<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\LegalCase */
class LegalCaseSummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'case_number' => $this->case_number,
            'title' => $this->title,
            'parties' => $this->parties,
            'current_status' => $this->current_status->value,
            'current_status_label' => $this->current_status->label(),
            'registered_at' => $this->registered_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'created_by_name' => $this->whenLoaded('creator', fn () => $this->creator?->name),
            'next_status' => $this->current_status->next()?->value,
            'next_status_label' => $this->current_status->next()?->label(),
            'can_update_status' => $request->user()?->can('updateStatus', $this->resource) ?? false,
        ];
    }
}