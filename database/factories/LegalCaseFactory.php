<?php

namespace Database\Factories;

use App\Enums\CaseStatus;
use App\Models\LegalCase;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LegalCase>
 */
class LegalCaseFactory extends Factory
{
    protected $model = LegalCase::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $year = now()->year;
        $sequence = fake()->unique()->numberBetween(100, 999);

        return [
            'case_number' => "LAPS-{$year}-{$sequence}",
            'title' => fake()->randomElement([
                'Sengketa Investasi',
                'Sengketa Perbankan',
                'Sengketa Asuransi',
                'Sengketa Pasar Modal',
                'Sengketa Pembiayaan',
            ]),
            'parties' => fake()->randomElement([
                'PT ABC vs Budi',
                'Bank XYZ vs Ani',
                'PT DEF vs Citra',
                'PT GHI vs Doni',
                'Bank JKL vs Eka',
            ]),
            'current_status' => CaseStatus::Registrasi,
            'registered_at' => fake()->dateTimeBetween('-6 months', 'now'),
            'created_by' => User::factory(),
        ];
    }

    public function status(CaseStatus $status): static
    {
        return $this->state(fn () => ['current_status' => $status]);
    }
}