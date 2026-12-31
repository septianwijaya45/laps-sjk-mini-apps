<?php

namespace Tests\Feature;

use App\Models\LegalCase;
use App\Models\User;
use Database\Seeders\CaseFlowSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CaseHistoryIndexTest extends TestCase
{
    use RefreshDatabase;

    public function test_cases_page_shows_history_for_selected_case(): void
    {
        $this->seed(CaseFlowSeeder::class);

        $admin = User::query()->where('email', 'admin@caseflow.test')->firstOrFail();
        $case = LegalCase::query()->where('case_number', 'LAPS-2026-001')->firstOrFail();

        $expected = $case->statusHistories()->count();
        $this->assertGreaterThan(0, $expected);

        $response = $this->actingAs($admin)->get(route('cases.index', [
            'search' => 'LAPS-2026-001',
            'selected_case' => $case->id,
        ]));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('cases/index')
            ->where('selectedCaseId', $case->id)
            ->where('selectedCase.case_number', 'LAPS-2026-001')
            ->has('histories', $expected)
        );
    }

    public function test_histories_route_redirects_to_cases(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get(route('histories.index'));
        $response->assertRedirect(route('cases.index'));
    }

    public function test_status_update_from_cases_index_refreshes_history_panel(): void
    {
        $this->seed(CaseFlowSeeder::class);

        $admin = User::query()->where('email', 'admin@caseflow.test')->firstOrFail();
        $case = LegalCase::query()->where('case_number', 'LAPS-2026-001')->firstOrFail();
        $before = $case->statusHistories()->count();

        $response = $this->actingAs($admin)->patch(route('cases.status.update', $case), [
            'new_status' => 'mediasi',
            'notes' => 'Uji panel history satu halaman',
            'from_cases_index' => true,
            'filter_search' => 'LAPS-2026-001',
        ]);

        $response->assertRedirect(route('cases.index', [
            'selected_case' => $case->id,
            'search' => 'LAPS-2026-001',
        ]));

        $this->assertSame($before + 1, $case->fresh()->statusHistories()->count());
    }
}