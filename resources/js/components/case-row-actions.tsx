import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { LegalCaseSummary } from '@/types';
import {
    ArrowRightLeft,
    ExternalLink,
    Eye,
    MoreHorizontal,
    Pencil,
} from 'lucide-react';

export function CaseRowActions({
    item,
    canUpdate,
    canUpdateStatus,
    onChangeStatus,
}: {
    item: LegalCaseSummary;
    canUpdate: boolean;
    canUpdateStatus: boolean;
    onChangeStatus: (item: LegalCaseSummary) => void;
}) {
    const showStatus =
        canUpdateStatus && item.can_update_status && item.next_status;

    return (
        <div className="flex items-center gap-1">
            {showStatus ? (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="hidden h-8 border-blue-200 text-blue-900 hover:bg-blue-50 lg:inline-flex"
                    onClick={() => onChangeStatus(item)}
                >
                    <ArrowRightLeft className="size-3.5" />
                    Tahapan
                </Button>
            ) : null}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        aria-label="Menu aksi"
                    >
                        <MoreHorizontal className="size-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                        <Link
                            href={`/cases/${item.id}`}
                            className="flex cursor-pointer items-center gap-2"
                        >
                            <Eye className="size-4" />
                            Detail
                        </Link>
                    </DropdownMenuItem>
                    {showStatus ? (
                        <DropdownMenuItem
                            onClick={() => onChangeStatus(item)}
                            className="gap-2"
                        >
                            <ArrowRightLeft className="size-4" />
                            Ubah tahapan
                        </DropdownMenuItem>
                    ) : null}
                    {canUpdate ? (
                        <DropdownMenuItem asChild>
                            <Link
                                href={`/cases/${item.id}/edit`}
                                className="flex cursor-pointer items-center gap-2"
                            >
                                <Pencil className="size-4" />
                                Edit data
                            </Link>
                        </DropdownMenuItem>
                    ) : null}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <a
                            href={`/public/cases/${item.case_number}/history`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex cursor-pointer items-center gap-2"
                        >
                            <ExternalLink className="size-4" />
                            History publik
                        </a>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}