import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
    paginationPageLinks,
    type PaginatorPayload,
} from '@/lib/pagination';

export function PaginationLinks<T>({
    paginator,
}: {
    paginator: PaginatorPayload<T>;
}) {
    const { meta } = paginator;
    const links = paginationPageLinks(paginator);

    if (!meta || meta.last_page <= 1) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <p className="text-sm text-muted-foreground">
                Menampilkan {meta.from ?? 0}–{meta.to ?? 0} dari {meta.total}{' '}
                data
            </p>
            <div className="flex flex-wrap gap-1">
                {links.map((link) => {
                    const label = link.label
                        .replace('&laquo;', '«')
                        .replace('&raquo;', '»')
                        .replace(/<[^>]+>/g, '');

                    if (!link.url) {
                        return (
                            <Button
                                key={link.label}
                                variant="outline"
                                size="sm"
                                disabled
                                className="min-w-9"
                            >
                                {label}
                            </Button>
                        );
                    }

                    return (
                        <Button
                            key={link.label}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            className="min-w-9"
                            asChild
                        >
                            <Link
                                href={link.url}
                                preserveScroll
                                preserveState
                            >
                                {label}
                            </Link>
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}