import { Form, Head, Link } from '@inertiajs/react';
import { FormField } from '@/components/form-field';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function CasesCreate() {
    return (
        <>
            <Head title="Tambah Perkara" />
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Tambah Perkara"
                    description="Isi data registrasi perkara baru. Status awal otomatis Registrasi dan tercatat di history."
                />

                <Card className="border-border/60 shadow-sm">
                    <CardHeader className="space-y-1">
                        <CardTitle>Form Perkara</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Kolom bertanda{' '}
                            <span className="text-destructive">*</span> wajib
                            diisi.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <Form
                            action="/cases"
                            method="post"
                            className="space-y-5"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <FormField
                                        id="case_number"
                                        label="Nomor Perkara"
                                        hint="Format unik, contoh: LAPS-2026-016. Tidak boleh duplikat dengan perkara lain."
                                        error={errors.case_number}
                                        required
                                    >
                                        <Input
                                            id="case_number"
                                            name="case_number"
                                            placeholder="LAPS-2026-016"
                                            autoComplete="off"
                                            required
                                        />
                                    </FormField>

                                    <FormField
                                        id="title"
                                        label="Judul Perkara"
                                        hint="Ringkas menggambarkan jenis sengketa, misalnya Sengketa Investasi atau Sengketa Perbankan."
                                        error={errors.title}
                                        required
                                    >
                                        <Input
                                            id="title"
                                            name="title"
                                            placeholder="Sengketa Investasi"
                                            required
                                        />
                                    </FormField>

                                    <FormField
                                        id="parties"
                                        label="Para Pihak"
                                        hint="Sebutkan pihak yang bersengketa, misalnya: PT ABC vs Budi Santoso."
                                        error={errors.parties}
                                        required
                                    >
                                        <Textarea
                                            id="parties"
                                            name="parties"
                                            rows={3}
                                            placeholder="PT ABC vs Budi Santoso"
                                            required
                                        />
                                    </FormField>

                                    <FormField
                                        id="registration_notes"
                                        label="Catatan Registrasi"
                                        hint="Opsional. Akan disimpan di history pertama (registrasi). Kosongkan untuk catatan standar sistem."
                                        error={errors.registration_notes}
                                    >
                                        <Textarea
                                            id="registration_notes"
                                            name="registration_notes"
                                            rows={2}
                                            placeholder="Registrasi perkara berhasil dilakukan."
                                        />
                                    </FormField>

                                    <FormField
                                        id="registered_at"
                                        label="Tanggal Registrasi"
                                        hint="Opsional. Jika dikosongkan, sistem memakai tanggal hari ini."
                                        error={errors.registered_at}
                                    >
                                        <Input
                                            id="registered_at"
                                            name="registered_at"
                                            type="date"
                                        />
                                    </FormField>

                                    <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            Simpan Perkara
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link href="/cases">Batal</Link>
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CasesCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Data Perkara', href: '/cases' },
        { title: 'Tambah', href: '/cases/create' },
    ],
};