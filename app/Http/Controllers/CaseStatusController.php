<?php

namespace App\Http\Controllers;

use App\Enums\CaseStatus;
use App\Http\Requests\UpdateCaseStatusRequest;
use App\Models\LegalCase;
use App\Services\CaseStatusService;
use Illuminate\Http\RedirectResponse;
use InvalidArgumentException;

class CaseStatusController extends Controller
{
    public function __construct(private CaseStatusService $caseStatusService) {}

    public function update(UpdateCaseStatusRequest $request, LegalCase $case): RedirectResponse
    {
        $validated = $request->validated();

        try {
            $newStatus = CaseStatus::from($validated['new_status']);
            $this->caseStatusService->transition(
                $case,
                $newStatus,
                $validated['notes'],
                $request->user(),
                (bool) ($validated['is_public'] ?? false),
            );
        } catch (InvalidArgumentException $exception) {
            return $this->redirectToCasesIndex($request, $case)
                ->withErrors(['new_status' => $exception->getMessage()])
                ->withInput();
        }

        return $this->redirectToCasesIndex($request, $case)
            ->with('success', 'Status perkara berhasil diperbarui.');
    }

    private function redirectToCasesIndex(UpdateCaseStatusRequest $request, LegalCase $case): RedirectResponse
    {
        if ($request->boolean('from_cases_index')) {
            return redirect()->route('cases.index', array_filter([
                'selected_case' => $case->id,
                'search' => $request->input('filter_search'),
                'status' => $request->input('filter_status'),
                'page' => $request->input('filter_page'),
            ], fn ($value) => $value !== null && $value !== ''));
        }

        return back();
    }
}