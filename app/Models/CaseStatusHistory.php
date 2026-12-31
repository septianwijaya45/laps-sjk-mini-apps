<?php

namespace App\Models;

use App\Enums\CaseStatus;
use Database\Factories\CaseStatusHistoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['case_id', 'old_status', 'new_status', 'notes', 'is_public', 'changed_by'])]
class CaseStatusHistory extends Model
{
    /** @use HasFactory<CaseStatusHistoryFactory> */
    use HasFactory;

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'old_status' => CaseStatus::class,
            'new_status' => CaseStatus::class,
            'is_public' => 'boolean',
            'created_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (CaseStatusHistory $history): void {
            if (! $history->created_at) {
                $history->created_at = now();
            }
        });
    }

    /**
     * @return BelongsTo<LegalCase, $this>
     */
    public function legalCase(): BelongsTo
    {
        return $this->belongsTo(LegalCase::class, 'case_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}