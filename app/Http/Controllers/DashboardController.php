<?php

namespace App\Http\Controllers;

use App\Enums\CaseStatus;
use App\Http\Resources\LegalCaseSummaryResource;
use App\Models\LegalCase;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $stats = [
            'total' => LegalCase::query()->count(),
            'in_progress' => LegalCase::query()->where('current_status', '!=', CaseStatus::Selesai)->count(),
            'completed' => LegalCase::query()->where('current_status', CaseStatus::Selesai)->count(),
            'registrasi' => LegalCase::query()->where('current_status', CaseStatus::Registrasi)->count(),
            'mediasi' => LegalCase::query()->where('current_status', CaseStatus::Mediasi)->count(),
            'adjudikasi' => LegalCase::query()->where('current_status', CaseStatus::Adjudikasi)->count(),
            'keputusan' => LegalCase::query()->where('current_status', CaseStatus::Keputusan)->count(),
        ];

        $recentCases = LegalCase::query()
            ->with('creator')
            ->latest('updated_at')
            ->limit(10)
            ->get();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentCases' => $this->resolveResourceCollection(
                LegalCaseSummaryResource::collection($recentCases),
            ),
            'statusOptions' => $this->statusOptions(),
        ]);
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (CaseStatus $status) => ['value' => $status->value, 'label' => $status->label()],
            CaseStatus::ordered(),
        );
    }
}