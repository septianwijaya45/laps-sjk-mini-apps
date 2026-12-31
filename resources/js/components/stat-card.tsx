import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StatCard({
    title,
    value,
    icon: Icon,
    accent = 'text-blue-900',
    className,
}: {
    title: string;
    value: number;
    icon: LucideIcon;
    accent?: string;
    className?: string;
}) {
    return (
        <Card className={cn('border-border/60 shadow-sm', className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                <Icon className={cn('size-4', accent)} />
            </CardHeader>
            <CardContent>
                <div className={cn('text-2xl font-bold tabular-nums', accent)}>
                    {value}
                </div>
            </CardContent>
        </Card>
    );
}