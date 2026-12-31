import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export function FormField({
    id,
    label,
    hint,
    error,
    required,
    children,
    className,
}: {
    id?: string;
    label: string;
    hint?: string;
    error?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('grid gap-2', className)}>
            <Label htmlFor={id} className="text-foreground">
                {label}
                {required ? (
                    <span className="text-destructive" aria-hidden>
                        {' '}
                        *
                    </span>
                ) : null}
            </Label>
            {hint ? (
                <p className="text-sm text-muted-foreground">{hint}</p>
            ) : null}
            {children}
            <InputError message={error} />
        </div>
    );
}