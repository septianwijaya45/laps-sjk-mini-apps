export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type PaginatorPayload<T> = {
    data: T[];
    links?:
        | PaginationLink[]
        | {
              first?: string | null;
              last?: string | null;
              prev?: string | null;
              next?: string | null;
          };
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        links?: PaginationLink[];
    };
};

export function paginationPageLinks(
    paginator: PaginatorPayload<unknown>,
): PaginationLink[] {
    const top = paginator.links;
    if (Array.isArray(top)) {
        return top;
    }

    if (Array.isArray(paginator.meta?.links)) {
        return paginator.meta.links;
    }

    return [];
}

/** Menyeragamkan paginator Laravel mentah vs API Resource untuk Inertia. */
export function normalizePaginator<T>(raw: unknown): PaginatorPayload<T> {
    if (!raw || typeof raw !== 'object') {
        return emptyPaginator();
    }

    const record = raw as Record<string, unknown>;

    if (record.meta && typeof record.meta === 'object' && Array.isArray(record.data)) {
        return raw as PaginatorPayload<T>;
    }

    const data = Array.isArray(record.data) ? (record.data as T[]) : [];
    const pageLinks = Array.isArray(record.links)
        ? (record.links as PaginationLink[])
        : [];

    return {
        data,
        links: pageLinks,
        meta: {
            current_page: Number(record.current_page ?? 1),
            last_page: Number(record.last_page ?? 1),
            per_page: Number(record.per_page ?? 15),
            total: Number(record.total ?? data.length),
            from: (record.from as number | null) ?? null,
            to: (record.to as number | null) ?? null,
            links: pageLinks,
        },
    };
}

function emptyPaginator<T>(): PaginatorPayload<T> {
    return {
        data: [],
        meta: {
            current_page: 1,
            last_page: 1,
            per_page: 15,
            total: 0,
            from: null,
            to: null,
            links: [],
        },
    };
}