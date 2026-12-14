import { STATUS_META } from '@/lib/applications';
import { cn } from '@/lib/utils';
import type { ApplicationStatus } from '@/types';

type StatusBadgeProps = {
    status: ApplicationStatus;
    className?: string;
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
    const meta = STATUS_META[status];

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight whitespace-nowrap',
                meta.badgeClass,
                className,
            )}
        >
            {meta.label}
        </span>
    );
}
