import { useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { LegalCaseSummary, StatusOption } from '@/types';
import { useEffect } from 'react';

export function ChangeStatusDialog({
    open,
    onOpenChange,
    legalCase,
    nextStatus,
    statusOptions,
    statusUpdateUrl,
    reloadOnly,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    legalCase: LegalCaseSummary;
    nextStatus: string | null | undefined;
    statusOptions: StatusOption[];
    statusUpdateUrl: string;
    reloadOnly?: string[];
}) {
    const targetLabel =
        statusOptions.find((s) => s.value === nextStatus)?.label ?? nextStatus;

    const form = useForm({
        new_status: nextStatus ?? '',
        notes: '',
        is_public: false,
    });

    useEffect(() => {
        if (open) {
            form.setData({
                new_status: nextStatus ?? '',
                notes: '',
                is_public: false,
            });
            form.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, nextStatus]);

    function submit() {
        form.patch(statusUpdateUrl, {
            preserveScroll: true,
            only: reloadOnly ?? [
                'legalCase',
                'histories',
                'nextStatus',
                'can',
                'flash',
                'errors',
            ],
            onSuccess: () => onOpenChange(false),
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Ubah Tahapan Perkara</DialogTitle>
                    <DialogDescription>
                        Perubahan status akan dicatat otomatis dalam history.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                    <div className="grid gap-1 text-sm">
                        <span className="text-muted-foreground">
                            Nomor perkara
                        </span>
                        <span className="font-semibold">
                            {legalCase.case_number}
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-muted-foreground">
                            Status saat ini:
                        </span>
                        <StatusBadge
                            status={legalCase.current_status}
                            label={legalCase.current_status_label}
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-muted-foreground">
                            Status tujuan:
                        </span>
                        {targetLabel ? (
                            <StatusBadge
                                status={nextStatus ?? ''}
                                label={targetLabel}
                            />
                        ) : (
                            <span className="text-destructive">
                                Tidak ada tahapan berikutnya
                            </span>
                        )}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="notes">Catatan perubahan</Label>
                        <Textarea
                            id="notes"
                            value={form.data.notes}
                            onChange={(e) =>
                                form.setData('notes', e.target.value)
                            }
                            placeholder="Jelaskan alasan perubahan status..."
                            rows={4}
                        />
                        <InputError message={form.errors.notes} />
                        <InputError message={form.errors.new_status} />
                    </div>
                    <ChatLabel
                        checked={form.data.is_public}
                        onCheckedChange={(checked) =>
                            form.setData('is_public', checked)
                        }
                    />
                </div>
                <DialogFooter className="gap-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        disabled={form.processing || !nextStatus}
                        onClick={submit}
                    >
                        Simpan Perubahan
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ChatLabel({
    checked,
    onCheckedChange,
}: {
    checked: boolean;
    onCheckedChange: (v: boolean) => void;
}) {
    return (
        <div className="flex items-start gap-2">
            <Checkbox
                id="is_public"
                checked={checked}
                onCheckedChange={(v) => onCheckedChange(v === true)}
            />
            <div className="grid gap-1">
                <Label htmlFor="is_public" className="font-normal">
                    Tampilkan catatan ini pada halaman publik
                </Label>
                <p className="text-xs text-muted-foreground">
                    Hanya catatan yang ditandai publik yang terlihat di{' '}
                    <code className="text-xs">/public/cases/…/history</code>
                </p>
            </div>
        </div>
    );
}