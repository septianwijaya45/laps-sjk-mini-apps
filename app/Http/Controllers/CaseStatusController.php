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
            return back()
                ->withErrors(['new_status' => $exception->getMessage()])
                ->withInput();
        }

        return back()->with('success', 'Status perkara berhasil diperbarui.');
    }
}