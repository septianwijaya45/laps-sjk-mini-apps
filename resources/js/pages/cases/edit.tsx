import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { LegalCaseSummary } from '@/types';

export default function CasesEdit({ legalCase }: { legalCase: LegalCaseSummary }) {
    return (
        <>
            <Head title={`Edit ${legalCase.case_number}`} />
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 md:p-6">
                <motionTitle number={legalCase.case_number} />

                <Card>
                    <CardHeader>
                        <CardTitle>Edit Data Perkara</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form
                            action={`/cases/${legalCase.id}`}
                            method="put"
                            className="space-y-4"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <Field
                                        label="Nomor Perkara"
                                        error={errors.case_number}
                                    >
                                        <Input
                                            name="case_number"
                                            defaultValue={legalCase.case_number}
                                            required
                                        />
                                    </Field>
                                    <Field label="Judul" error={errors.title}>
                                        <Input
                                            name="title"
                                            defaultValue={legalCase.title}
                                            required
                                        />
                                    </Field>
                                    <Field
                                        label="Para Pihak"
                                        error={errors.parties}
                                    >
                                        <Textarea
                                            name="parties"
                                            defaultValue={legalCase.parties}
                                            rows={3}
                                            required
                                        />
                                    </Field>
                                    <div className="flex gap-2 pt-2">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="bg-blue-900 hover:bg-blue-950"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={`/cases/${legalCase.id}`}
                                            >
                                                Batal
                                            </Link>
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

function motionTitle({ number }: { number: string }) {
    return (
        <div>
            <h1 className="text-2xl font-bold text-blue-950">Edit Perkara</h1>
            <p className="text-muted-foreground">{number}</p>
        </div>
    );
}

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label>{label}</Label>
            {children}
            <InputError message={error} />
        </div>
    );
}

CasesEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Data Perkara', href: '/cases' },
        { title: 'Edit', href: '#' },
    ],
};