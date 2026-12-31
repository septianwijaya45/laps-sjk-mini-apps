<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Staff = 'staff';
    case Viewer = 'viewer';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrator',
            self::Staff => 'Staff',
            self::Viewer => 'Viewer',
        };
    }

    public function canManageCases(): bool
    {
        return $this === self::Admin || $this === self::Staff;
    }

    public function canUpdateStatus(): bool
    {
        return $this === self::Admin || $this === self::Staff;
    }
}