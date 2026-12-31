import { useForm, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { LegalCaseSummary } from '@/types';
import type { ReactNode } from 'react';

type FilterContext = {
    search: string;
    status: string;
    page: number;
};

export function CaseInlineStatusForm({
    item,
    filters,
    enabled,
}: {
    item: LegalCaseSummary;
    filters: FilterContext;
    enabled: boolean;
}) {
    const pageProps = usePage().props as {
        errors?: Record<string, string>;
        selectedCaseId?: number | null;
    };
    const { errors, selectedCaseId } = pageProps;

    const form = useForm({
        new_status: item.next_status ?? '',
        notes: '',
        is_public: false,
        from_cases_index: true,
        filter_search: filters.search,
        filter_status: filters.status,
        filter_page: filters.page,
        inline_case_id: item.id,
    });

    if (!enabled || !item.can_update_status) {
        return (
            <span className="text-xs text-muted-foreground">
                Tidak ada izin
            </span>
        );
    }

    if (!item.next_status) {
        return (
            <span className="text-xs font-medium text-emerald-700">
                Tahap final
            </span>
        );
    }

    const showErrors =
        errors && selectedCaseId === item.id ? errors : undefined;

    function submit() {
        form.patch(`/cases/${item.id}/status`, {
            preserveScroll: true,
            only: [
                'cases',
                'histories',
                'selectedCase',
                'selectedCaseId',
                'stats',
                'flash',
                'errors',
            ],
        });
    }

    return (
        <div
            className="flex min-w-[220px] flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
        >
            <motionLabeled label="Tahap berikutnya">
                <Select
                    value={form.data.new_status}
                    onValueChange={(value) => form.setData('new_status', value)}
                >
                    <SelectTrigger className="h-9 bg-white">
                        <SelectValue placeholder="Pilih tahap" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={item.next_status}>
                            {item.next_status_label ?? item.next_status}
                        </SelectItem>
                    </SelectContent>
                </Select>
            </motionLabeled>
            <motionLabeled label="Catatan">
                <Input
                    className="h-9 bg-white"
                    placeholder="Wajib diisi"
                    value={form.data.notes}
                    onChange={(e) => form.setData('notes', e.target.value)}
                />
            </motionLabeled>
            <Button
                type="button"
                size="sm"
                className="w-full"
                disabled={form.processing}
                onClick={submit}
            >
                Simpan
            </Button>
            <InputError message={showErrors?.notes} />
            <InputError message={showErrors?.new_status} />
        </div>
    );
}

function motionLabeled({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-1">
            <Label className="text-xs text-muted-foreground">{label}</Label>
            {children}
        </div>
    );
}