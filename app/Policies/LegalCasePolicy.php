<?php

namespace App\Policies;

use App\Enums\CaseStatus;
use App\Enums\UserRole;
use App\Models\LegalCase;
use App\Models\User;

class LegalCasePolicy
{
    public function viewAny(User $user): bool
    {
        return $this->isInternalUser($user);
    }

    public function view(User $user, LegalCase $legalCase): bool
    {
        return $this->isInternalUser($user);
    }

    public function create(User $user): bool
    {
        return $user->role->canManageCases();
    }

    public function update(User $user, LegalCase $legalCase): bool
    {
        return $user->role->canManageCases();
    }

    public function updateStatus(User $user, LegalCase $legalCase): bool
    {
        if (! $user->role->canUpdateStatus()) {
            return false;
        }

        if ($legalCase->current_status === CaseStatus::Selesai && $user->role !== UserRole::Admin) {
            return false;
        }

        return true;
    }

    private function isInternalUser(User $user): bool
    {
        return in_array($user->role, [UserRole::Admin, UserRole::Staff, UserRole::Viewer], true);
    }
}