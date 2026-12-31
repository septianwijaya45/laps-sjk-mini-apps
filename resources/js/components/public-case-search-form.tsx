import { FormEvent, useState } from 'react';
import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function PublicCaseSearchForm({
    initialCaseNumber = '',
    notFound = false,
    compact = false,
}: {
    initialCaseNumber?: string;
    notFound?: boolean;
    compact?: boolean;
}) {
    const [caseNumber, setCaseNumber] = useState(initialCaseNumber);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const trimmed = caseNumber.trim();
        if (trimmed === '') {
            return;
        }
        router.get('/public/cases', { case_number: trimmed });
    };

    return (
        <form onSubmit={submit} className={compact ? 'flex flex-col gap-3 sm:flex-row sm:items-end' : 'space-y-4'}>
            <div className={compact ? 'min-w-0 flex-1 space-y-2' : 'space-y-2'}>
                <Label htmlFor="public_case_number">Nomor perkara</Label>
                <Input
                    id="public_case_number"
                    name="case_number"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    placeholder="LAPS-2026-001"
                    required
                    autoComplete="off"
                    className="bg-white"
                />
                <p className="text-xs text-muted-foreground">
                    Masukkan nomor perkara persis seperti saat registrasi (mis. LAPS-2026-001).
                </p>
                {notFound ? (
                    <InputError
                        message={`Perkara dengan nomor "${initialCaseNumber}" tidak ditemukan.`}
                    />
                ) : null}
            </div>
            <Button type="submit" className={compact ? 'shrink-0' : 'w-full sm:w-auto'}>
                <Search className="mr-2 size-4" />
                Lihat riwayat publik
            </Button>
        </form>
    );
}