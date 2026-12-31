<?php

namespace Database\Seeders;

use App\Enums\CaseStatus;
use App\Enums\UserRole;
use App\Models\LegalCase;
use App\Models\User;
use App\Services\CaseStatusService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CaseFlowSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@caseflow.test'],
            [
                'name' => 'Administrator',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'role' => UserRole::Admin,
            ],
        );

        $staff = User::query()->updateOrCreate(
            ['email' => 'staff@caseflow.test'],
            [
                'name' => 'Staff Mediasi',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'role' => UserRole::Staff,
            ],
        );

        $service = app(CaseStatusService::class);

        $samples = [
            ['LAPS-2026-001', 'Sengketa Investasi', 'PT ABC vs Budi', CaseStatus::Registrasi],
            ['LAPS-2026-002', 'Sengketa Perbankan', 'Bank XYZ vs Ani', CaseStatus::Mediasi],
            ['LAPS-2026-003', 'Sengketa Asuransi', 'PT DEF vs Citra', CaseStatus::Adjudikasi],
            ['LAPS-2026-004', 'Sengketa Pembiayaan', 'PT GHI vs Doni', CaseStatus::Keputusan],
            ['LAPS-2026-005', 'Sengketa Pasar Modal', 'PT JKL vs Eka', CaseStatus::Selesai],
        ];

        foreach ($samples as [$number, $title, $parties, $targetStatus]) {
            if (LegalCase::query()->where('case_number', $number)->exists()) {
                continue;
            }

            $case = new LegalCase([
                'case_number' => $number,
                'title' => $title,
                'parties' => $parties,
                'registered_at' => now()->subDays(fake()->numberBetween(10, 60)),
            ]);

            $service->registerCase($case, $admin);

            $this->advanceCaseToStatus($service, $case->fresh(), $targetStatus, $admin);
        }

        $statuses = CaseStatus::ordered();
        $counter = 6;

        while (LegalCase::query()->count() < 15) {
            $caseNumber = sprintf('LAPS-2026-%03d', $counter++);
            $target = fake()->randomElement($statuses);

            $case = new LegalCase([
                'case_number' => $caseNumber,
                'title' => fake()->randomElement([
                    'Sengketa Kredit Konsumen',
                    'Sengketa Unit Link',
                    'Sengketa Deposito',
                    'Sengketa Kustodian',
                    'Sengketa Multifinance',
                ]),
                'parties' => fake()->company().' vs '.fake()->name(),
                'registered_at' => now()->subDays(fake()->numberBetween(5, 120)),
            ]);

            $service->registerCase($case, fake()->randomElement([$admin, $staff]));
            $this->advanceCaseToStatus($service, $case->fresh(), $target, fake()->randomElement([$admin, $staff]));
        }
    }

    private function advanceCaseToStatus(CaseStatusService $service, LegalCase $case, CaseStatus $target, User $user): void
    {
        $status = $case->current_status;

        while ($status !== $target && $status->next() !== null) {
            $next = $status->next();
            assert($next instanceof CaseStatus);

            $history = $service->transition(
                $case->fresh(),
                $next,
                match ($next) {
                    CaseStatus::Mediasi => 'Perkara memasuki tahap mediasi.',
                    CaseStatus::Adjudikasi => 'Mediasi tidak berhasil, perkara dilanjutkan ke adjudikasi.',
                    CaseStatus::Keputusan => 'Proses adjudikasi selesai, menunggu keputusan.',
                    CaseStatus::Selesai => 'Keputusan telah dijatuhkan dan perkara ditutup.',
                    default => 'Pembaruan status perkara.',
                },
                $user,
                in_array($next, [CaseStatus::Mediasi, CaseStatus::Selesai], true),
            );

            if ($next === CaseStatus::Selesai) {
                $history->update(['is_public' => true]);
            }

            $status = $next;
            $case = $case->fresh();
        }
    }
}