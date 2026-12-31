<?php

namespace Tests\Feature;

use App\Enums\CaseStatus;
use App\Models\CaseStatusHistory;
use App\Models\LegalCase;
use App\Models\User;
use App\Services\CaseStatusService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class CaseFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        CaseStatusHistory::flushEventListeners();
        parent::tearDown();
    }

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    private function staff(): User
    {
        return User::factory()->staff()->create();
    }

    private function createCase(User $user, string $number = 'LAPS-TEST-001'): LegalCase
    {
        $response = $this->actingAs($user)->post(route('cases.store'), [
            'case_number' => $number,
            'title' => 'Sengketa Uji',
            'parties' => 'A vs B',
        ]);

        $response->assertRedirect();

        return LegalCase::query()->where('case_number', $number)->firstOrFail();
    }

    public function test_admin_can_view_case_list(): void
    {
        $admin = $this->admin();
        $this->createCase($admin);

        $response = $this->actingAs($admin)->get(route('cases.index'));
        $response->assertOk();
    }

    public function test_admin_can_create_case(): void
    {
        $admin = $this->admin();

        $response = $this->actingAs($admin)->post(route('cases.store'), [
            'case_number' => 'LAPS-2026-901',
            'title' => 'Sengketa Baru',
            'parties' => 'PT X vs Y',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('cases', ['case_number' => 'LAPS-2026-901']);
        $this->assertDatabaseHas('case_status_histories', [
            'new_status' => CaseStatus::Registrasi->value,
        ]);
    }

    public function test_duplicate_case_number_rejected(): void
    {
        $admin = $this->admin();
        $this->createCase($admin, 'LAPS-DUP-001');

        $response = $this->actingAs($admin)->post(route('cases.store'), [
            'case_number' => 'LAPS-DUP-001',
            'title' => 'Lain',
            'parties' => 'C vs D',
        ]);

        $response->assertSessionHasErrors('case_number');
    }

    public function test_admin_can_advance_status_in_sequence(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Mediasi->value,
            'notes' => 'Masuk mediasi',
        ]);

        $response->assertRedirect();
        $case->refresh();
        $this->assertSame(CaseStatus::Mediasi, $case->current_status);
    }

    public function test_status_cannot_skip_stages(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Adjudikasi->value,
            'notes' => 'Lompati mediasi',
        ]);

        $response->assertSessionHasErrors('new_status');
        $this->assertSame(CaseStatus::Registrasi, $case->fresh()->current_status);
    }

    public function test_notes_required_for_status_change(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Mediasi->value,
            'notes' => '',
        ]);

        $response->assertSessionHasErrors('notes');
    }

    public function test_same_status_cannot_be_saved(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Registrasi->value,
            'notes' => 'Sama',
        ]);

        $response->assertSessionHasErrors('new_status');
    }

    public function test_completed_case_cannot_be_changed_by_staff(): void
    {
        $admin = $this->admin();
        $staff = $this->staff();
        $case = $this->createCase($admin);

        foreach ([CaseStatus::Mediasi, CaseStatus::Adjudikasi, CaseStatus::Keputusan, CaseStatus::Selesai] as $status) {
            $this->actingAs($admin)->patch(route('cases.status.update', $case), [
                'new_status' => $status->value,
                'notes' => 'Progress '.$status->value,
            ]);
            $case->refresh();
        }

        $response = $this->actingAs($staff)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Keputusan->value,
            'notes' => 'Coba ubah lagi',
        ]);

        $response->assertForbidden();
    }

    public function test_each_status_change_creates_one_history(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);
        $initial = $case->statusHistories()->count();

        $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Mediasi->value,
            'notes' => 'Satu history',
        ]);

        $this->assertSame($initial + 1, $case->fresh()->statusHistories()->count());
    }

    public function test_old_history_remains_when_status_changes(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);
        $firstHistoryId = $case->statusHistories()->first()->id;

        $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Mediasi->value,
            'notes' => 'Lanjut',
        ]);

        $this->assertDatabaseHas('case_status_histories', ['id' => $firstHistoryId]);
    }

    public function test_transaction_rolls_back_when_history_fails(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        CaseStatusHistory::creating(function () {
            throw new \RuntimeException('Simulated history failure');
        });

        $this->actingAs($admin)
            ->patch(route('cases.status.update', $case), [
                'new_status' => CaseStatus::Mediasi->value,
                'notes' => 'Harus gagal',
            ])
            ->assertStatus(500);

        $this->assertSame(CaseStatus::Registrasi, $case->fresh()->current_status);
        $this->assertSame(1, $case->fresh()->statusHistories()->count());
    }

    public function test_public_index_shows_search_form(): void
    {
        $response = $this->get(route('public.cases.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('public/case-search')
            ->where('case_number', '')
            ->where('not_found', false)
        );
    }

    public function test_public_search_redirects_when_case_number_exists(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->get(route('public.cases.index', ['case_number' => $case->case_number]));

        $response->assertRedirect(route('public.cases.history', ['caseNumber' => $case->case_number]));
    }

    public function test_public_search_shows_not_found_for_unknown_number(): void
    {
        $response = $this->get(route('public.cases.index', ['case_number' => 'LAPS-9999-404']));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('public/case-search')
            ->where('case_number', 'LAPS-9999-404')
            ->where('not_found', true)
        );
    }

    public function test_public_page_only_shows_public_histories(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Mediasi->value,
            'notes' => 'Internal saja',
            'is_public' => false,
        ]);

        $response = $this->get(route('public.cases.history', $case->case_number));
        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('public/case-history')
            ->has('histories', 1)
        );
    }

    public function test_user_without_permission_cannot_change_status(): void
    {
        $viewer = User::factory()->viewer()->create();
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->actingAs($viewer)->patch(route('cases.status.update', $case), [
            'new_status' => CaseStatus::Mediasi->value,
            'notes' => 'Tidak boleh',
        ]);

        $response->assertForbidden();
    }

    public function test_public_endpoint_is_read_only(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);

        $response = $this->post(route('public.cases.history', $case->case_number), [
            'notes' => 'hack',
        ]);

        $response->assertStatus(405);
    }

    public function test_service_rejects_invalid_transition(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);
        $service = app(CaseStatusService::class);

        $this->expectException(InvalidArgumentException::class);
        $service->transition($case, CaseStatus::Selesai, 'loncat', $admin);
    }

    public function test_completed_status_cannot_transition_further(): void
    {
        $admin = $this->admin();
        $case = $this->createCase($admin);
        $service = app(CaseStatusService::class);

        foreach ([CaseStatus::Mediasi, CaseStatus::Adjudikasi, CaseStatus::Keputusan, CaseStatus::Selesai] as $status) {
            $service->transition($case->fresh(), $status, 'ok', $admin);
        }

        $this->expectException(InvalidArgumentException::class);
        $service->transition($case->fresh(), CaseStatus::Keputusan, 'mundur', $admin);
    }
}