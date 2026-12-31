import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function CasesCreate() {
    return (
        <>
            <Head title="Tambah Perkara" />
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold text-blue-950">
                        Tambah Perkara
                    </h1>
                    <p className="text-muted-foreground">
                        Registrasi perkara baru akan mencatat history awal
                        secara otomatis.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Form Perkara</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form
                            action="/cases"
                            method="post"
                            className="space-y-4"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <motionField
                                        id="case_number"
                                        label="Nomor Perkara"
                                        error={errors.case_number}
                                    >
                                        <Input
                                            id="case_number"
                                            name="case_number"
                                            placeholder="LAPS-2026-001"
                                            required
                                        />
                                    </motionField>
                                    <motionField
                                        id="title"
                                        label="Judul Perkara"
                                        error={errors.title}
                                    >
                                        <Input
                                            id="title"
                                            name="title"
                                            required
                                        />
                                    </motionField>
                                    <motionField
                                        id="parties"
                                        label="Para Pihak"
                                        error={errors.parties}
                                    >
                                        <Textarea
                                            id="parties"
                                            name="parties"
                                            rows={3}
                                            required
                                        />
                                    </motionField>
                                    <motionField
                                        id="registration_notes"
                                        label="Catatan Registrasi (opsional)"
                                        error={errors.registration_notes}
                                    >
                                        <Textarea
                                            id="registration_notes"
                                            name="registration_notes"
                                            rows={2}
                                        />
                                    </motionField>
                                    <motionField
                                        id="registered_at"
                                        label="Tanggal Registrasi (opsional)"
                                        error={errors.registered_at}
                                    >
                                        <Input
                                            id="registered_at"
                                            name="registered_at"
                                            type="date"
                                        />
                                    </motionField>
                                    <div className="flex gap-2 pt-2">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="bg-blue-900 hover:bg-blue-950"
                                        >
                                            Simpan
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

function motionField({
    id,
    label,
    error,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

CasesCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Data Perkara', href: '/cases' },
        { title: 'Tambah', href: '/cases/create' },
    ],
};