import { useState } from 'react';
import { cn } from '@/lib/utils';

type UserAvatarProps = {
    avatarUrl: string | null;
    initials: string;
    name: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
};

const sizeClasses: Record<NonNullable<UserAvatarProps['size']>, string> = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-xs',
    lg: 'h-14 w-14 text-base',
    xl: 'h-24 w-24 text-2xl',
};

export default function UserAvatar({
    avatarUrl,
    initials,
    name,
    size = 'md',
    className,
}: UserAvatarProps) {
    const [imageError, setImageError] = useState(false);
    const showImage = Boolean(avatarUrl) && !imageError;

    return (
        <div
            className={cn(
                'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0C1A2E] font-bold tracking-tight text-white select-none',
                sizeClasses[size],
                className,
            )}
            aria-label={name}
        >
            {showImage ? (
                <img
                    src={avatarUrl ?? undefined}
                    alt={name}
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover"
                />
            ) : (
                <span>{initials}</span>
            )}
        </div>
    );
}
