import { Head } from '@inertiajs/react';
import { PublicCaseSearchForm } from '@/components/public-case-search-form';
import { PublicPageShell } from '@/components/public-page-shell';

export default function PublicCaseSearch({
    case_number,
    not_found,
}: {
    case_number: string;
    not_found: boolean;
}) {
    return (
        <>
            <Head title="Cari riwayat publik" />
            <PublicPageShell
                title="Riwayat Tahapan Perkara"
                subtitle="Informasi publik transparansi penyelesaian sengketa sektor jasa keuangan."
            >
                <section className="rounded-xl border bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-blue-950">
                        Cari berdasarkan nomor perkara
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Ketik nomor perkara untuk membuka timeline yang ditandai
                        publik. Tidak perlu login.
                    </p>
                    <div className="mt-6">
                        <PublicCaseSearchForm
                            initialCaseNumber={case_number}
                            notFound={not_found}
                        />
                    </div>
                </section>
                <p className="text-center text-xs text-muted-foreground">
                    Hanya tahapan yang ditandai publik yang ditampilkan. Halaman
                    ini tidak mengizinkan perubahan data.
                </p>
            </PublicPageShell>
        </>
    );
}