import { Head, Link } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/date';
import { dashboard } from '@/routes';
import type {
    DashboardStats,
    LegalCaseSummary,
    StatusOption,
} from '@/types';
import {
    Briefcase,
    ClipboardCheck,
    Gavel,
    Handshake,
    ListChecks,
    Scale,
    ScrollText,
} from 'lucide-react';

type Props = {
    stats: DashboardStats;
    recentCases: LegalCaseSummary[];
    statusOptions: StatusOption[];
};

export default function Dashboard({ stats, recentCases }: Props) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Dashboard CaseFlow"
                    description="Monitoring perkara LAPS SJK secara ringkas dan real-time dari database."
                />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Perkara"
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
                    <StatCard
                        title="Tahap Keputusan"
                        value={stats.keputusan}
                        icon={ScrollText}
                        accent="text-violet-800"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Registrasi"
                        value={stats.registrasi}
                        icon={Scale}
                        accent="text-slate-800"
                    />
                    <StatCard
                        title="Mediasi"
                        value={stats.mediasi}
                        icon={Handshake}
                        accent="text-sky-800"
                    />
                    <StatCard
                        title="Adjudikasi"
                        value={stats.adjudikasi}
                        icon={Gavel}
                        accent="text-amber-800"
                    />
                    <StatCard
                        title="Keputusan"
                        value={stats.keputusan}
                        icon={ScrollText}
                        accent="text-violet-800"
                    />
                </div>

                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Perkara Terbaru</CardTitle>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/cases">Lihat semua</Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-sm">
                            <thead>
                                <tr className="border-b text-left text-muted-foreground">
                                    <th className="pb-3 font-medium">Nomor</th>
                                    <th className="pb-3 font-medium">Judul</th>
                                    <th className="pb-3 font-medium">
                                        Para Pihak
                                    </th>
                                    <th className="pb-3 font-medium">
                                        Tahapan
                                    </th>
                                    <th className="pb-3 font-medium">
                                        Terakhir Diperbarui
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentCases.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="py-3 font-medium">
                                            <Link
                                                href={`/cases/${item.id}`}
                                                className="text-blue-900 hover:underline"
                                            >
                                                {item.case_number}
                                            </Link>
                                        </td>
                                        <td className="py-3">{item.title}</td>
                                        <td className="py-3">{item.parties}</td>
                                        <td className="py-3">
                                            <StatusBadge
                                                status={item.current_status}
                                                label={
                                                    item.current_status_label
                                                }
                                            />
                                        </td>
                                        <td className="py-3 text-muted-foreground">
                                            {item.updated_at
                                                ? formatDate(item.updated_at)
                                                : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};