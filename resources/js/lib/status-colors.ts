const statusColorMap: Record<string, string> = {
    registrasi: 'bg-slate-100 text-slate-800 border-slate-200',
    mediasi: 'bg-sky-100 text-sky-900 border-sky-200',
    adjudikasi: 'bg-amber-100 text-amber-900 border-amber-200',
    keputusan: 'bg-violet-100 text-violet-900 border-violet-200',
    selesai: 'bg-emerald-100 text-emerald-900 border-emerald-200',
};

export function statusBadgeClass(status: string): string {
    return statusColorMap[status] ?? 'bg-muted text-muted-foreground border-border';
}