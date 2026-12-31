import { StatusBadge } from '@/components/status-badge';
import { format } from '@/lib/date';
import type { CaseStatusHistoryItem } from '@/types';

export function CaseHistoryTimeline({
    histories,
    title,
    showInternal = true,
}: {
    histories: CaseStatusHistoryItem[];
    title?: string;
    showInternal?: boolean;
}) {
    return (
        <div className="space-y-4">
            {title ? (
                <h3 className="text-lg font-semibold tracking-tight text-blue-950">
                    {title}
                </h3>
            ) : null}
            <div className="space-y-0">
                {histories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Belum ada riwayat status.
                    </p>
                ) : (
                    histories.map((item) => (
                        <div
                            key={item.id}
                            className="relative border-l-2 border-blue-200 pb-8 pl-6 last:pb-0"
                        >
                            <span className="absolute top-1 -left-[9px] size-4 rounded-full border-2 border-white bg-blue-800 shadow-sm" />
                            <div className="space-y-3 rounded-lg border border-border/70 bg-card p-4 shadow-sm">
                                <div className="text-sm font-medium text-foreground">
                                    {item.created_at
                                        ? format(item.created_at)
                                        : '-'}
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    {item.old_status_label ? (
                                        <>
                                            <StatusBadge
                                                status={item.old_status ?? ''}
                                                label={item.old_status_label}
                                            />
                                            <span className="text-muted-foreground">
                                                →
                                            </span>
                                            <StatusBadge
                                                status={item.new_status}
                                                label={item.new_status_label}
                                            />
                                        </>
                                    ) : (
                                        <span className="text-sm font-medium">
                                            Perkara didaftarkan ·{' '}
                                            <StatusBadge
                                                status={item.new_status}
                                                label={item.new_status_label}
                                            />
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Catatan
                                    </p>
                                    <p className="mt-1 text-sm whitespace-pre-wrap">
                                        {item.notes}
                                    </p>
                                </div>
                                {showInternal ? (
                                    <p className="text-sm text-muted-foreground">
                                        Diubah oleh:{' '}
                                        <span className="font-medium text-foreground">
                                            {item.changed_by_name ?? '—'}
                                        </span>
                                        {!item.is_public ? (
                                            <span className="ml-2 text-xs text-amber-700">
                                                (Internal)
                                            </span>
                                        ) : null}
                                    </p>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        {item.public_actor_label ?? 'LAPS SJK'}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}