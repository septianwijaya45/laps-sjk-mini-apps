import { Head, Link, router } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { PaginationLinks } from '@/components/pagination-links';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { format } from '@/lib/date';
import { normalizePaginator } from '@/lib/pagination';
import type { CaseStatusHistoryItem, Paginated } from '@/types';
import { History, Search } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

type Props = {
    histories: Paginated<CaseStatusHistoryItem>;
    filters: { search: string };
};

export default function HistoriesIndex({ histories: rawHistories, filters }: Props) {
    const histories = useMemo(
        () => normalizePaginator<CaseStatusHistoryItem>(rawHistories),
        [rawHistories],
    );
    const [search, setSearch] = useState(filters.search);
    const rows = histories.data;
    const hasSearch = filters.search.trim().length > 0;

    function onSearch(e: FormEvent) {
        e.preventDefault();
        router.get(
            '/histories',
            { search: search.trim() },
            { preserveState: true, replace: true },
        );
    }

    function clearSearch() {
        setSearch('');
        router.get('/histories', {}, { preserveState: true, replace: true });
    }

    return (
        <>
            <Head title="Monitoring History" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Monitoring History"
                    description="Seluruh perubahan tahapan perkara. Cari berdasarkan nomor atau judul perkara (contoh: LAPS-2026-001)."
                />

                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">Pencarian</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3 sm:flex-row">
                        <form
                            onSubmit={onSearch}
                            className="flex flex-1 gap-2"
                        >
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Nomor atau judul perkara..."
                                className="bg-white"
                            />
                            <Button type="submit" variant="secondary">
                                <Search className="size-4" />
                                Cari
                            </Button>
                        </form>
                        {hasSearch ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={clearSearch}
                            >
                                Reset
                            </Button>
                        ) : null}
                    </CardContent>
                </Card>

                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-base">
                            {hasSearch
                                ? `Hasil pencarian "${filters.search}"`
                                : 'Semua riwayat'}
                        </CardTitle>
                        <span className="text-sm text-muted-foreground">
                            {histories.meta.total} catatan
                        </span>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-2">
                        {rows.length === 0 ? (
                            <EmptyHistoryState
                                hasSearch={hasSearch}
                                search={filters.search}
                            />
                        ) : (
                            rows.map((item) => (
                                <HistoryCard key={item.id} item={item} />
                            ))
                        )}
                        <PaginationLinks paginator={histories} />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function EmptyHistoryState({
    hasSearch,
    search,
}: {
    hasSearch: boolean;
    search: string;
}) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
            <History className="size-10 text-blue-900/40" />
            {hasSearch ? (
                <>
                    <p className="text-base font-medium text-foreground">
                        Tidak ada history yang cocok dengan pencarian.
                    </p>
                    <p className="max-w-md text-sm text-muted-foreground">
                        Tidak ditemukan catatan untuk{' '}
                        <span className="font-medium text-foreground">
                            &quot;{search}&quot;
                        </span>
                        . Periksa nomor perkara atau reset filter untuk melihat
                        seluruh history.
                    </p>
                </>
            ) : (
                <>
                    <p className="text-base font-medium text-foreground">
                        Belum ada history perkara.
                    </p>
                    <p className="max-w-md text-sm text-muted-foreground">
                        History akan muncul otomatis setelah perkara
                        didaftarkan atau tahapannya diubah.
                    </p>
                </>
            )}
        </div>
    );
}

function HistoryCard({ item }: { item: CaseStatusHistoryItem }) {
    return (
        <article className="rounded-lg border border-border/70 bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <Link
                        href={`/cases/${item.case_id}`}
                        className="font-semibold text-blue-900 hover:underline"
                    >
                        {item.case_number ?? '—'}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                        {item.case_title ?? '—'}
                    </p>
                </div>
                <time className="text-sm text-muted-foreground">
                    {item.created_at ? format(item.created_at) : '-'}
                </time>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
                {item.old_status_label ? (
                    <>
                        <StatusBadge
                            status={item.old_status ?? ''}
                            label={item.old_status_label}
                        />
                        <span className="text-muted-foreground">→</span>
                    </>
                ) : (
                    <span className="text-sm text-muted-foreground">
                        Registrasi ·
                    </span>
                )}
                <StatusBadge
                    status={item.new_status}
                    label={item.new_status_label}
                />
            </div>
            <p className="mt-2 text-sm whitespace-pre-wrap">{item.notes}</p>
            <p className="mt-2 text-sm text-muted-foreground">
                Diubah oleh: {item.changed_by_name ?? '—'}
            </p>
        </article>
    );
}

HistoriesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Monitoring History', href: '/histories' },
    ],
};