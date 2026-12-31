import { Badge } from '@/components/ui/badge';
import { statusBadgeClass } from '@/lib/status-colors';
import { cn } from '@/lib/utils';

export function StatusBadge({
    label,
    status,
    className,
}: {
    label: string;
    status: string;
    className?: string;
}) {
    return (
        <Badge
            variant="outline"
            className={cn('font-medium', statusBadgeClass(status), className)}
        >
            {label}
        </Badge>
    );
}