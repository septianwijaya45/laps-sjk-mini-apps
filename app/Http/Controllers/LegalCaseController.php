<?php

namespace App\Http\Controllers;

use App\Enums\CaseStatus;
use App\Http\Requests\StoreLegalCaseRequest;
use App\Http\Requests\UpdateLegalCaseRequest;
use App\Http\Resources\CaseStatusHistoryResource;
use App\Http\Resources\LegalCaseSummaryResource;
use App\Models\LegalCase;
use App\Services\CaseStatusService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LegalCaseController extends Controller
{
    public function __construct(private CaseStatusService $caseStatusService) {}

    public function index(Request $request): Response
    {
        $this->authorize('viewAny', LegalCase::class);

        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->trim()->toString();
        $selectedCaseId = $request->integer('selected_case') ?: null;

        $cases = LegalCase::query()
            ->with('creator')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('case_number', 'like', "%{$search}%")
                        ->orWhere('title', 'like', "%{$search}%");
                });
            })
            ->when($status !== '', fn ($query) => $query->where('current_status', $status))
            ->latest('updated_at')
            ->paginate(10)
            ->withQueryString();

        if (! $selectedCaseId && $cases->isNotEmpty()) {
            $selectedCaseId = $cases->first()->id;
        }

        $selectedCase = null;
        $histories = [];

        if ($selectedCaseId) {
            $selected = LegalCase::query()
                ->with(['creator', 'statusHistories.changedBy'])
                ->find($selectedCaseId);

            if ($selected) {
                $selectedCase = (new LegalCaseSummaryResource($selected))->resolve();
                $histories = $this->resolveResourceCollection(
                    CaseStatusHistoryResource::collection($selected->statusHistories)
                        ->additional(['internal' => true]),
                );
            }
        }

        return Inertia::render('cases/index', [
            'cases' => LegalCaseSummaryResource::collection($cases),
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'selectedCaseId' => $selectedCaseId,
            'selectedCase' => $selectedCase,
            'histories' => $histories,
            'stats' => $this->caseStats(),
            'statusOptions' => $this->statusOptions(),
            'can' => [
                'create' => $request->user()->can('create', LegalCase::class),
                'update' => $request->user()->can('create', LegalCase::class),
                'updateStatus' => $request->user()->role->canUpdateStatus(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorize('create', LegalCase::class);

        return Inertia::render('cases/create');
    }

    public function store(StoreLegalCaseRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $case = new LegalCase([
            'case_number' => $validated['case_number'],
            'title' => $validated['title'],
            'parties' => $validated['parties'],
            'registered_at' => $validated['registered_at'] ?? now(),
        ]);

        $this->caseStatusService->registerCase(
            $case,
            $request->user(),
            $validated['registration_notes'] ?? 'Registrasi perkara berhasil dilakukan.',
        );

        return redirect()
            ->route('cases.index', ['selected_case' => $case->id])
            ->with('success', 'Perkara berhasil didaftarkan.');
    }

    public function show(Request $request, LegalCase $case): Response
    {
        $this->authorize('view', $case);

        $case->load(['creator', 'statusHistories.changedBy']);

        return Inertia::render('cases/show', [
            'legalCase' => (new LegalCaseSummaryResource($case))->resolve(),
            'histories' => $this->resolveResourceCollection(
                CaseStatusHistoryResource::collection($case->statusHistories)
                    ->additional(['internal' => true]),
            ),
            'statusOptions' => $this->statusOptions(),
            'can' => [
                'update' => $request->user()->can('update', $case),
                'updateStatus' => $request->user()->can('updateStatus', $case),
            ],
        ]);
    }

    public function edit(Request $request, LegalCase $case): Response
    {
        $this->authorize('update', $case);

        return Inertia::render('cases/edit', [
            'legalCase' => (new LegalCaseSummaryResource($case))->resolve(),
        ]);
    }

    public function update(UpdateLegalCaseRequest $request, LegalCase $case): RedirectResponse
    {
        $case->update($request->validated());

        return redirect()
            ->route('cases.show', $case)
            ->with('success', 'Data perkara berhasil diperbarui.');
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

    /**
     * @return array<string, int>
     */
    private function caseStats(): array
    {
        return [
            'total' => LegalCase::query()->count(),
            'in_progress' => LegalCase::query()->where('current_status', '!=', CaseStatus::Selesai)->count(),
            'completed' => LegalCase::query()->where('current_status', CaseStatus::Selesai)->count(),
        ];
    }
}