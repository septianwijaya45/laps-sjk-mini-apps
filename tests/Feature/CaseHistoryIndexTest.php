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

    public function test_histories_search_by_case_number_returns_records(): void
    {
        $this->seed(CaseFlowSeeder::class);

        $admin = User::query()->where('email', 'admin@caseflow.test')->firstOrFail();
        $case = LegalCase::query()->where('case_number', 'LAPS-2026-001')->firstOrFail();

        $this->assertGreaterThan(0, $case->statusHistories()->count());

        $response = $this->actingAs($admin)->get(route('histories.index', [
            'search' => 'LAPS-2026-001',
        ]));

        $response->assertOk();
        $expected = $case->statusHistories()->count();

        $response->assertInertia(fn ($page) => $page
            ->component('histories/index')
            ->has('histories.data', $expected)
            ->where('histories.meta.total', $expected)
            ->where('filters.search', 'LAPS-2026-001')
            ->where('histories.data.0.case_number', 'LAPS-2026-001')
        );
    }

    public function test_histories_search_with_no_match_returns_empty_data(): void
    {
        $this->seed(CaseFlowSeeder::class);

        $admin = User::query()->where('email', 'admin@caseflow.test')->firstOrFail();

        $response = $this->actingAs($admin)->get(route('histories.index', [
            'search' => 'TIDAK-ADA-999',
        ]));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('histories/index')
            ->has('histories.data', 0)
        );
    }
}