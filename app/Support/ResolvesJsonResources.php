<?php

namespace App\Support;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

trait ResolvesJsonResources
{
    /**
     * @return list<mixed>
     */
    protected function resolveResourceCollection(AnonymousResourceCollection $collection): array
    {
        $payload = $collection->resolve();

        if (isset($payload['data']) && is_array($payload['data'])) {
            return $payload['data'];
        }

        return is_array($payload) ? $payload : [];
    }

    /**
     * Bentuk konsisten untuk Inertia + komponen pagination React.
     *
     * @param  list<mixed>  $data
     * @return array{data: list<mixed>, links: array<string, string|null>, meta: array<string, mixed>}
     */
    protected function paginatorPayload(LengthAwarePaginator $paginator, array $data): array
    {
        return [
            'data' => array_values($data),
            'links' => [
                'first' => $paginator->url(1),
                'last' => $paginator->url($paginator->lastPage()),
                'prev' => $paginator->previousPageUrl(),
                'next' => $paginator->nextPageUrl(),
            ],
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
                'links' => $paginator->linkCollection()->toArray(),
            ],
        ];
    }
}