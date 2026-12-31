<?php

namespace App\Enums;

enum CaseStatus: string
{
    case Registrasi = 'registrasi';
    case Mediasi = 'mediasi';
    case Adjudikasi = 'adjudikasi';
    case Keputusan = 'keputusan';
    case Selesai = 'selesai';

    public function label(): string
    {
        return match ($this) {
            self::Registrasi => 'Registrasi',
            self::Mediasi => 'Mediasi',
            self::Adjudikasi => 'Adjudikasi',
            self::Keputusan => 'Keputusan',
            self::Selesai => 'Selesai',
        };
    }

    public function next(): ?self
    {
        return match ($this) {
            self::Registrasi => self::Mediasi,
            self::Mediasi => self::Adjudikasi,
            self::Adjudikasi => self::Keputusan,
            self::Keputusan => self::Selesai,
            self::Selesai => null,
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return $this->next() === $target;
    }

    /**
     * @return list<self>
     */
    public static function ordered(): array
    {
        return [
            self::Registrasi,
            self::Mediasi,
            self::Adjudikasi,
            self::Keputusan,
            self::Selesai,
        ];
    }

    public function isInProgress(): bool
    {
        return $this !== self::Selesai;
    }
}