import { Head, Link, router, usePage } from '@inertiajs/react';
import { CaseHistoryTimeline } from '@/components/case-history-timeline';
import { CaseInlineStatusForm } from '@/components/case-inline-status-form';
import { PageHeader } from '@/components/page-header';
import { PaginationLinks } from '@/components/pagination-links';
import { StatCard } from '@/components/stat-card';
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
import { normalizePaginator } from '@/lib/pagination';
import { cn } from '@/lib/utils';
import type {
    CaseStatusHistoryItem,
    DashboardStats,
    LegalCaseSummary,
    Paginated,
    StatusOption,
} from '@/types';
import { Briefcase, ClipboardCheck, ListChecks, Plus, Search } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

type Props = {
    cases: Paginated<LegalCaseSummary>;
    filters: { search: string; status: string };
    selectedCaseId: number | null;
    selectedCase: LegalCaseSummary | null;
    histories: CaseStatusHistoryItem[];
    stats: Pick<DashboardStats, 'total' | 'in_progress' | 'completed'>;
    statusOptions: StatusOption[];
    can: { create: boolean; update: boolean; updateStatus: boolean };
    flash?: { success?: string | null };
};

export default function CasesIndex({
    cases: rawCases,
    filters,
    selectedCaseId,
    selectedCase,
    histories,
    stats,
    statusOptions,
    can,
}: Props) {
    const cases = useMemo(
        () => normalizePaginator<LegalCaseSummary>(rawCases),
        [rawCases],
    );
    const { flash } = usePage<Props>().props;
    const [search, setSearch] = useState(filters.search);

    const filterContext = {
        search: filters.search,
        status: filters.status,
        page: cases.meta.current_page,
    };

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
    }, [flash?.success]);

    function queryParams(extra: Record<string, string | number | undefined> = {}) {
        return {
            search: filters.search || undefined,
            status: filters.status || undefined,
            page: cases.meta.current_page > 1 ? cases.meta.current_page : undefined,
            ...extra,
        };
    }

    function applyFilters(next: { search?: string; status?: string }) {
        router.get(
            '/cases',
            queryParams({
                search: next.search ?? search,
                status: next.status ?? filters.status,
                page: undefined,
                selected_case: selectedCaseId ?? undefined,
            }),
            { preserveState: true, replace: true },
        );
    }

    function onSearch(e: FormEvent) {
        e.preventDefault();
        applyFilters({ search });
    }

    function selectCase(id: number) {
        router.get(
            '/cases',
            queryParams({ selected_case: id }),
            {
                preserveState: true,
                replace: true,
                preserveScroll: true,
                only: ['selectedCaseId', 'selectedCase', 'histories'],
            },
        );
    }

    return (
        <>
            <Head title="Kelola Perkara" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Kelola Perkara"
                    description="Satu halaman: tabel perkara, ubah tahapan (dropdown + Simpan), dan history langsung terlihat di bawah."
                    actions={
                        can.create ? (
                            <Button asChild size="sm" variant="outline">
                                <Link href="/cases/create">
                                    <Plus className="size-4" />
                                    Tambah
                                </Link>
                            </Button>
                        ) : undefined
                    }
                />

                <div className="grid gap-3 sm:grid-cols-3">
                    <StatCard
                        title="Total"
                        value={stats.total}
                        icon={Briefcase}
                    />
                    <StatCard
                        title="Dalam Proses"
                        value={stats.in_progress}
                        icon={ListChecks}
                        accent="text-sky-800"
                    />
                    <StatCard
                        title="Selesai"
                        value={stats.completed}
                        icon={ClipboardCheck}
                        accent="text-emerald-800"
                    />
                </div>

                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Pencarian</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3 md:flex-row">
                        <form
                            onSubmit={onSearch}
                            className="flex flex-1 gap-2"
                        >
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Nomor atau judul..."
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
                            <SelectTrigger className="w-full bg-white md:w-52">
                                <SelectValue placeholder="Semua tahapan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua tahapan</SelectItem>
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
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                            Daftar Perkara
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Klik baris untuk memilih perkara. Ubah tahapan
                            lewat dropdown dan tombol Simpan di kolom kanan.
                        </p>
                    </CardHeader>
                    <CardContent className="overflow-x-auto pt-2">
                        <table className="w-full min-w-[1100px] text-sm">
                            <thead>
                                <tr className="border-b border-blue-100 bg-blue-50/80 text-left text-xs font-semibold uppercase tracking-wide text-blue-900/80">
                                    <th className="px-3 py-3">Nomor</th>
                                    <th className="px-3 py-3">Judul / Pihak</th>
                                    <th className="px-3 py-3">Tahapan</th>
                                    <th className="px-3 py-3">Diperbarui</th>
                                    <th className="min-w-[240px] px-3 py-3">
                                        Ubah tahapan
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {cases.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="py-10 text-center text-muted-foreground"
                                        >
                                            Tidak ada perkara.
                                        </td>
                                    </tr>
                                ) : (
                                    cases.data.map((item) => {
                                        const selected =
                                            selectedCaseId === item.id;
                                        return (
                                            <tr
                                                key={item.id}
                                                className={cn(
                                                    'cursor-pointer border-b border-border/60 transition-colors last:border-0',
                                                    selected
                                                        ? 'bg-blue-50/90'
                                                        : 'hover:bg-white',
                                                )}
                                                onClick={() =>
                                                    selectCase(item.id)
                                                }
                                            >
                                                <td className="px-3 py-3 font-semibold text-blue-950">
                                                    {item.case_number}
                                                </td>
                                                <td className="px-3 py-3">
                                                    <div className="font-medium">
                                                        {item.title}
                                                    </div>
                                                    <div className="max-w-xs truncate text-muted-foreground">
                                                        {item.parties}
                                                    </div>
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
                                                    {item.updated_at
                                                        ? formatDate(
                                                              item.updated_at,
                                                          )
                                                        : '-'}
                                                </td>
                                                <td className="px-3 py-3 align-top">
                                                    <CaseInlineStatusForm
                                                        item={item}
                                                        filters={filterContext}
                                                        enabled={
                                                            can.updateStatus
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                        <PaginationLinks paginator={cases} />
                    </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base">
                            History perkara
                            {selectedCase ? (
                                <span className="ml-2 font-normal text-muted-foreground">
                                    — {selectedCase.case_number}
                                </span>
                            ) : null}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Setiap simpan tahapan langsung menambah catatan
                            (status lama, baru, catatan, waktu) di panel ini.
                        </p>
                    </CardHeader>
                    <CardContent>
                        {selectedCase ? (
                            <CaseHistoryTimeline
                                title={`Riwayat Tahapan – ${selectedCase.case_number}`}
                                histories={histories}
                            />
                        ) : (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                Pilih perkara pada tabel untuk melihat history.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CasesIndex.layout = {
    breadcrumbs: [{ title: 'Kelola Perkara', href: '/cases' }],
};