<?php

namespace Database\Factories;

use App\Enums\CaseStatus;
use App\Models\CaseStatusHistory;
use App\Models\LegalCase;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CaseStatusHistory>
 */
class CaseStatusHistoryFactory extends Factory
{
    protected $model = CaseStatusHistory::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'case_id' => LegalCase::factory(),
            'old_status' => null,
            'new_status' => CaseStatus::Registrasi,
            'notes' => 'Registrasi perkara berhasil dilakukan.',
            'is_public' => true,
            'changed_by' => User::factory(),
            'created_at' => now(),
        ];
    }
}