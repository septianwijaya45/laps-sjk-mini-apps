export type StatusOption = {
    value: string;
    label: string;
};

export type LegalCaseSummary = {
    id: number;
    case_number: string;
    title: string;
    parties: string;
    current_status: string;
    current_status_label: string;
    registered_at: string | null;
    updated_at: string | null;
    created_by_name?: string;
    next_status?: string | null;
    next_status_label?: string | null;
    can_update_status?: boolean;
};

export type CaseStatusHistoryItem = {
    id: number;
    case_id: number;
    old_status: string | null;
    old_status_label: string | null;
    new_status: string;
    new_status_label: string;
    notes: string;
    is_public: boolean;
    created_at: string | null;
    changed_by_name?: string | null;
    public_actor_label?: string | null;
    case_number?: string;
    case_title?: string;
};

export type DashboardStats = {
    total: number;
    in_progress: number;
    completed: number;
    registrasi: number;
    mediasi: number;
    adjudikasi: number;
    keputusan: number;
};

export type { PaginatorPayload as Paginated } from '@/lib/pagination';