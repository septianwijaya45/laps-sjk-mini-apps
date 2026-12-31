<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\CaseStatusHistory */
class CaseStatusHistoryResource extends JsonResource
{
    /**
     * @param  bool  $internal  When false, omits user-identifying information.
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $internal = $this->additional['internal'] ?? true;

        return [
            'id' => $this->id,
            'case_id' => $this->case_id,
            'old_status' => $this->old_status?->value,
            'old_status_label' => $this->old_status?->label(),
            'new_status' => $this->new_status->value,
            'new_status_label' => $this->new_status->label(),
            'notes' => $this->notes,
            'is_public' => $this->is_public,
            'created_at' => $this->created_at?->toIso8601String(),
            'changed_by_name' => $internal
                ? $this->whenLoaded('changedBy', fn () => $this->changedBy?->name)
                : null,
            'public_actor_label' => $internal ? null : 'LAPS SJK',
        ];
    }
}