<?php

namespace App\Services;

use App\Enums\CaseStatus;
use App\Models\CaseStatusHistory;
use App\Models\LegalCase;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class CaseStatusService
{
    public function registerCase(LegalCase $case, User $user, string $notes = 'Registrasi perkara berhasil dilakukan.'): LegalCase
    {
        return DB::transaction(function () use ($case, $user, $notes) {
            $case->current_status = CaseStatus::Registrasi;
            $case->registered_at = $case->registered_at ?? now();
            $case->created_by = $user->id;
            $case->save();

            CaseStatusHistory::query()->create([
                'case_id' => $case->id,
                'old_status' => null,
                'new_status' => CaseStatus::Registrasi,
                'notes' => $notes,
                'is_public' => true,
                'changed_by' => $user->id,
            ]);

            return $case->fresh(['creator', 'statusHistories.changedBy']);
        });
    }

    public function transition(
        LegalCase $case,
        CaseStatus $newStatus,
        string $notes,
        User $user,
        bool $isPublic = false,
    ): CaseStatusHistory {
        $currentStatus = $case->current_status;

        if ($currentStatus === $newStatus) {
            throw new InvalidArgumentException('Status tujuan tidak boleh sama dengan status saat ini.');
        }

        if (! $currentStatus->canTransitionTo($newStatus)) {
            throw new InvalidArgumentException(
                'Transisi status tidak valid. Tahapan harus berurutan: Registrasi → Mediasi → Adjudikasi → Keputusan → Selesai.'
            );
        }

        if (trim($notes) === '') {
            throw new InvalidArgumentException('Catatan perubahan wajib diisi.');
        }

        return DB::transaction(function () use ($case, $currentStatus, $newStatus, $notes, $user, $isPublic) {
            $history = CaseStatusHistory::query()->create([
                'case_id' => $case->id,
                'old_status' => $currentStatus,
                'new_status' => $newStatus,
                'notes' => $notes,
                'is_public' => $isPublic,
                'changed_by' => $user->id,
            ]);

            $case->current_status = $newStatus;
            $case->save();

            return $history->load('changedBy');
        });
    }
}