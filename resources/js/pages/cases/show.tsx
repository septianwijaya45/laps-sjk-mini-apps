import { Head, Link, usePage } from '@inertiajs/react';
import { CaseHistoryTimeline } from '@/components/case-history-timeline';
import { ChangeStatusDialog } from '@/components/change-status-dialog';
import { StatusBadge } from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/date';
import type {
    CaseStatusHistoryItem,
    LegalCaseSummary,
    StatusOption,
} from '@/types';
import { ExternalLink, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

type PageProps = {
    legalCase: LegalCaseSummary;
    histories: CaseStatusHistoryItem[];
    statusOptions: StatusOption[];
    can: { update: boolean; updateStatus: boolean };
    flash?: { success?: string | null };
};

export default function CasesShow({
    legalCase,
    histories,
    statusOptions,
    can,
}: PageProps) {
    const { flash } = usePage<PageProps>().props;
    const [statusOpen, setStatusOpen] = useState(false);

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
    }, [flash?.success]);

    return (
        <>
            <Head title={legalCase.case_number} />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-bold text-blue-950">
                                {legalCase.case_number}
                            </h1>
                            <StatusBadge
                                status={legalCase.current_status}
                                label={legalCase.current_status_label}
                            />
                        </div>
                        <p className="text-lg font-medium">{legalCase.title}</p>
                        <p className="text-muted-foreground">
                            {legalCase.parties}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Registrasi:{' '}
                            {legalCase.registered_at
                                ? formatDate(legalCase.registered_at)
                                : '-'}{' '}
                            · Diperbarui:{' '}
                            {legalCase.updated_at
                                ? formatDate(legalCase.updated_at)
                                : '-'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {can.update ? (
                            <Button variant="outline" asChild>
                                <Link href={`/cases/${legalCase.id}/edit`}>
                                    <Pencil className="size-4" />
                                    Edit
                                </Link>
                            </Button>
                        ) : null}
                        {can.updateStatus && legalCase.next_status ? (
                            <Button
                                className="bg-blue-900 hover:bg-blue-950"
                                onClick={() => setStatusOpen(true)}
                            >
                                Ubah Tahapan
                            </Button>
                        ) : null}
                        <Button variant="secondary" asChild>
                            <a
                                href={`/public/cases/${legalCase.case_number}/history`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <ExternalLink className="size-4" />
                                History Publik
                            </a>
                        </Button>
                    </div>
                </div>

                <Card className="border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle>
                            Riwayat Tahapan – {legalCase.case_number}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CaseHistoryTimeline histories={histories} />
                    </CardContent>
                </Card>
            </div>

            <ChangeStatusDialog
                open={statusOpen}
                onOpenChange={setStatusOpen}
                legalCase={legalCase}
                nextStatus={legalCase.next_status}
                statusOptions={statusOptions}
                statusUpdateUrl={`/cases/${legalCase.id}/status`}
            />
        </>
    );
}

CasesShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Data Perkara', href: '/cases' },
        { title: 'Detail', href: '#' },
    ],
};