import { Head } from '@inertiajs/react';
import { CaseHistoryTimeline } from '@/components/case-history-timeline';
import { PublicCaseSearchForm } from '@/components/public-case-search-form';
import { PublicPageShell } from '@/components/public-page-shell';
import { StatusBadge } from '@/components/status-badge';
import { formatDate } from '@/lib/date';
import type { CaseStatusHistoryItem } from '@/types';

type PublicCase = {
    case_number: string;
    title: string;
    current_status: string;
    current_status_label: string;
    registered_at: string | null;
};

export default function PublicCaseHistory({
    legalCase,
    histories,
}: {
    legalCase: PublicCase;
    histories: CaseStatusHistoryItem[];
}) {
    return (
        <>
            <Head title={`Status Publik ${legalCase.case_number}`} />
            <PublicPageShell
                title="Riwayat Tahapan Perkara"
                subtitle="Informasi publik transparansi penyelesaian sengketa sektor jasa keuangan."
            >
                    <section className="rounded-xl border bg-white p-6 shadow-sm">
                        <h2 className="text-sm font-medium text-blue-950">
                            Cari perkara lain
                        </h2>
                        <div className="mt-4">
                            <PublicCaseSearchForm
                                initialCaseNumber=""
                                compact
                            />
                        </div>
                    </section>
                    <section className="rounded-xl border bg-white p-6 shadow-sm">
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 className="text-xl font-semibold text-blue-950">
                                {legalCase.case_number}
                            </h2>
                            <StatusBadge
                                status={legalCase.current_status}
                                label={legalCase.current_status_label}
                            />
                        </div>
                        <p className="mt-2 text-lg font-medium">
                            {legalCase.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Terdaftar:{' '}
                            {legalCase.registered_at
                                ? formatDate(legalCase.registered_at)
                                : '-'}
                        </p>
                    </section>
                    <section className="rounded-xl border bg-white p-6 shadow-sm">
                        <CaseHistoryTimeline
                            title={`Timeline Publik – ${legalCase.case_number}`}
                            histories={histories}
                            showInternal={false}
                        />
                    </section>
                <p className="text-center text-xs text-muted-foreground">
                    Halaman ini hanya menampilkan informasi yang
                    ditandai publik. Tidak ada akses perubahan data.
                </p>
            </PublicPageShell>
        </>
    );
}