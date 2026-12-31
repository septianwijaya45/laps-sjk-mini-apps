import { Head, Link, router, usePage } from '@inertiajs/react';
import { CaseRowActions } from '@/components/case-row-actions';
import { ChangeStatusDialog } from '@/components/change-status-dialog';
import { PageHeader } from '@/components/page-header';
import { PaginationLinks } from '@/components/pagination-links';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate } from '@/lib/date';
import type { LegalCaseSummary, Paginated, StatusOption } from '@/types';
import { Plus, Search } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';

type Props = {
    cases: Paginated<LegalCaseSummary>;
    filters: { search: string; status: string };
    statusOptions: StatusOption[];
    can: { create: boolean; update: boolean; updateStatus: boolean };
    flash?: { success?: string | null };
};

export default function CasesIndex({
    cases,
    filters,
    statusOptions,
    can,
}: Props) {
    const { flash } = usePage<Props>().props;
    const [search, setSearch] = useState(filters.search);
    const [statusTarget, setStatusTarget] = useState<LegalCaseSummary | null>(
        null,
    );

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
    }, [flash?.success]);

    function applyFilters(next: { search?: string; status?: string }) {
        router.get(
            '/cases',
            {
                search: next.search ?? search,
                status: next.status ?? filters.status,
            },
            { preserveState: true, replace: true },
        );
    }

    function onSearch(e: FormEvent) {
        e.preventDefault();
        applyFilters({ search });
    }

    return (
        <>
            <Head title="Data Perkara" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Data Perkara"
                    description="Kelola daftar perkara, ubah tahapan dari tabel, serta cari dan filter berdasarkan status."
                    actions={
                        can.create ? (
                            <Button asChild>
                                <Link href="/cases/create">
                                    <Plus className="size-4" />
                                    Tambah Perkara
                                </Link>
                            </Button>
                        ) : undefined
                    }
                />

                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">
                            Filter & Pencarian
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3 md:flex-row">
                        <form
                            onSubmit={onSearch}
                            className="flex flex-1 gap-2"
                        >
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nomor atau judul perkara..."
                                className="bg-white"
                            />
                            <Button type="submit" variant="secondary">
                                <Search className="size-4" />
                                Cari
                            </Button>
                        </form>
                        <Select
                            value={filters.status || 'all'}
                            onValueChange={(value) =>
                                applyFilters({
                                    status: value === 'all' ? '' : value,
                                })
                            }
                        >
                            <SelectTrigger className="w-full bg-white md:w-56">
                                <SelectValue placeholder="Semua status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Semua status
                                </SelectItem>
                                {statusOptions.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                    <CardContent className="overflow-x-auto pt-6">
                        <table className="w-full min-w-[980px] text-sm">
                            <thead>
                                <tr className="border-b border-blue-100 bg-blue-50/50 text-left text-xs font-semibold uppercase tracking-wide text-blue-900/70">
                                    <th className="px-3 pb-3">Nomor</th>
                                    <th className="px-3 pb-3">Judul</th>
                                    <th className="px-3 pb-3">Para Pihak</th>
                                    <th className="px-3 pb-3">Tahapan</th>
                                    <th className="px-3 pb-3">Registrasi</th>
                                    <th className="px-3 pb-3">Diperbarui</th>
                                    <th className="px-3 pb-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cases.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            Tidak ada perkara yang cocok dengan
                                            filter.
                                        </td>
                                    </tr>
                                ) : (
                                    cases.data.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-border/60 transition-colors last:border-0 hover:bg-white/80"
                                        >
                                            <td className="px-3 py-3 font-semibold text-blue-950">
                                                <Link
                                                    href={`/cases/${item.id}`}
                                                    className="hover:underline"
                                                >
                                                    {item.case_number}
                                                </Link>
                                            </td>
                                            <td className="px-3 py-3">
                                                {item.title}
                                            </td>
                                            <td className="max-w-[200px] truncate px-3 py-3 text-muted-foreground">
                                                {item.parties}
                                            </td>
                                            <td className="px-3 py-3">
                                                <StatusBadge
                                                    status={
                                                        item.current_status
                                                    }
                                                    label={
                                                        item.current_status_label
                                                    }
                                                />
                                            </td>
                                            <td className="px-3 py-3 text-muted-foreground">
                                                {item.registered_at
                                                    ? formatDate(
                                                          item.registered_at,
                                                      )
                                                    : '-'}
                                            </td>
                                            <td className="px-3 py-3 text-muted-foreground">
                                                {item.updated_at
                                                    ? formatDate(
                                                          item.updated_at,
                                                      )
                                                    : '-'}
                                            </td>
                                            <td className="px-3 py-3">
                                                <CaseRowActions
                                                    item={item}
                                                    canUpdate={can.update}
                                                    canUpdateStatus={
                                                        can.updateStatus
                                                    }
                                                    onChangeStatus={
                                                        setStatusTarget
                                                    }
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                        <PaginationLinks paginator={cases} />
                    </CardContent>
                </Card>
            </div>

            {statusTarget ? (
                <ChangeStatusDialog
                    open={Boolean(statusTarget)}
                    onOpenChange={(open) => {
                        if (!open) {
                            setStatusTarget(null);
                        }
                    }}
                    legalCase={statusTarget}
                    nextStatus={statusTarget.next_status}
                    statusOptions={statusOptions}
                    statusUpdateUrl={`/cases/${statusTarget.id}/status`}
                    reloadOnly={['cases', 'flash', 'errors']}
                />
            ) : null}
        </>
    );
}

CasesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Data Perkara', href: '/cases' },
    ],
};