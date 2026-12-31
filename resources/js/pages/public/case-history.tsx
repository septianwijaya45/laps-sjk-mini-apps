import { Head } from '@inertiajs/react';
import { CaseHistoryTimeline } from '@/components/case-history-timeline';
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
            <div className="min-h-screen bg-slate-50">
                <header className="border-b bg-gradient-to-r from-blue-950 to-blue-900 text-white">
                    <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-10">
                        <p className="text-sm uppercase tracking-widest text-blue-100">
                            LAPS SJK · CaseFlow
                        </p>
                        <h1 className="text-3xl font-bold">
                            Riwayat Tahapan Perkara
                        </h1>
                        <p className="text-blue-100">
                            Informasi publik transparansi penyelesaian sengketa
                            sektor jasa keuangan.
                        </p>
                    </div>
                </header>
                <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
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
                </main>
            </div>
        </>
    );
}