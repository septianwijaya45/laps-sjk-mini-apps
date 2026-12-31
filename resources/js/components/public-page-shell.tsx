import type { ReactNode } from 'react';

export function PublicPageShell({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-slate-50">
            <header className="border-b bg-gradient-to-r from-blue-950 to-blue-900 text-white">
                <div className="mx-auto flex max-w-4xl flex-col gap-2 px-4 py-10">
                    <p className="text-sm uppercase tracking-widest text-blue-100">
                        LAPS SJK · CaseFlow
                    </p>
                    <h1 className="text-3xl font-bold">{title}</h1>
                    <p className="text-blue-100">{subtitle}</p>
                </div>
            </header>
            <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">{children}</main>
        </div>
    );
}