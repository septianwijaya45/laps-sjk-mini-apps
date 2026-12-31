<?php

namespace App\Models;

use App\Enums\CaseStatus;
use Database\Factories\LegalCaseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['case_number', 'title', 'parties', 'current_status', 'registered_at', 'created_by'])]
class LegalCase extends Model
{
    /** @use HasFactory<LegalCaseFactory> */
    use HasFactory;

    protected $table = 'cases';

    protected function casts(): array
    {
        return [
            'current_status' => CaseStatus::class,
            'registered_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<CaseStatusHistory, $this>
     */
    public function statusHistories(): HasMany
    {
        return $this->hasMany(CaseStatusHistory::class, 'case_id')->orderByDesc('created_at');
    }

    public function getRouteKeyName(): string
    {
        return 'id';
    }
}