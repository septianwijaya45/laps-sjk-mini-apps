import { Form, Head, Link } from '@inertiajs/react';
import { FormField } from '@/components/form-field';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { LegalCaseSummary } from '@/types';

export default function CasesEdit({
    legalCase,
}: {
    legalCase: LegalCaseSummary;
}) {
    return (
        <>
            <Head title={`Edit ${legalCase.case_number}`} />
            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-4 md:p-6">
                <PageHeader
                    title="Edit Perkara"
                    description={legalCase.case_number}
                />

                <Card className="border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle>Data Perkara</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Form
                            action={`/cases/${legalCase.id}`}
                            method="put"
                            className="space-y-5"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <FormField
                                        label="Nomor Perkara"
                                        hint="Nomor unik perkara; tidak mengubah tahapan atau history."
                                        error={errors.case_number}
                                        required
                                    >
                                        <Input
                                            name="case_number"
                                            defaultValue={legalCase.case_number}
                                            required
                                        />
                                    </FormField>
                                    <FormField
                                        label="Judul Perkara"
                                        error={errors.title}
                                        required
                                    >
                                        <Input
                                            name="title"
                                            defaultValue={legalCase.title}
                                            required
                                        />
                                    </FormField>
                                    <FormField
                                        label="Para Pihak"
                                        error={errors.parties}
                                        required
                                    >
                                        <Textarea
                                            name="parties"
                                            defaultValue={legalCase.parties}
                                            rows={3}
                                            required
                                        />
                                    </FormField>
                                    <div className="flex gap-2 border-t border-border/60 pt-4">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            Simpan Perubahan
                                        </Button>
                                        <Button variant="outline" asChild>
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

CasesEdit.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Data Perkara', href: '/cases' },
        { title: 'Edit', href: '#' },
    ],
};