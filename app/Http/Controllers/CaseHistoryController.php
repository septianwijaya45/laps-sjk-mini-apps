<?php

namespace App\Http\Controllers;

use App\Http\Resources\CaseStatusHistoryResource;
use App\Models\CaseStatusHistory;
use App\Models\LegalCase;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CaseHistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', LegalCase::class);

        $search = $request->string('search')->trim()->toString();

        $paginator = CaseStatusHistory::query()
            ->with(['legalCase', 'changedBy'])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($builder) use ($search) {
                    $builder
                        ->whereRelation('legalCase', 'case_number', 'like', "%{$search}%")
                        ->orWhereRelation('legalCase', 'title', 'like', "%{$search}%");
                });
            })
            ->latest('created_at')
            ->paginate(15)
            ->withQueryString();

        $data = $paginator->getCollection()
            ->map(function (CaseStatusHistory $history) use ($request) {
                $row = (new CaseStatusHistoryResource($history))
                    ->additional(['internal' => true])
                    ->toArray($request);

                $row['case_number'] = $history->legalCase?->case_number;
                $row['case_title'] = $history->legalCase?->title;

                return $row;
            })
            ->all();

        return Inertia::render('histories/index', [
            'histories' => $this->paginatorPayload($paginator, $data),
            'filters' => ['search' => $search],
        ]);
    }
}