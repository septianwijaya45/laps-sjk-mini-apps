<?php

namespace App\Http\Controllers;

use App\Http\Resources\CaseStatusHistoryResource;
use App\Models\LegalCase;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicCaseHistoryController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $caseNumber = trim($request->string('case_number')->toString());

        if ($caseNumber === '') {
            return Inertia::render('public/case-search', [
                'case_number' => '',
                'not_found' => false,
            ]);
        }

        $exists = LegalCase::query()
            ->where('case_number', $caseNumber)
            ->exists();

        if ($exists) {
            return redirect()->route('public.cases.history', ['caseNumber' => $caseNumber]);
        }

        return Inertia::render('public/case-search', [
            'case_number' => $caseNumber,
            'not_found' => true,
        ]);
    }

    public function show(Request $request, string $caseNumber): Response
    {
        $case = LegalCase::query()
            ->where('case_number', $caseNumber)
            ->firstOrFail();

        $publicHistories = $case->statusHistories()
            ->where('is_public', true)
            ->with('changedBy')
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('public/case-history', [
            'legalCase' => [
                'case_number' => $case->case_number,
                'title' => $case->title,
                'current_status' => $case->current_status->value,
                'current_status_label' => $case->current_status->label(),
                'registered_at' => $case->registered_at?->toIso8601String(),
            ],
            'histories' => $this->resolveResourceCollection(
                CaseStatusHistoryResource::collection($publicHistories)
                    ->additional(['internal' => false]),
            ),
        ]);
    }
}