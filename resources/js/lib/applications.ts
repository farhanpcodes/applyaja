import type { ApplicationStatus } from '@/types';

export type StatusMeta = {
    value: ApplicationStatus;
    label: string;
    badgeClass: string;
    dotClass: string;
    barClass: string;
    isActive: boolean;
};

export const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
    applied: {
        value: 'applied',
        label: 'Applied',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
        dotClass: 'bg-slate-400',
        barClass: 'bg-slate-500',
        isActive: true,
    },
    screening: {
        value: 'screening',
        label: 'Screening',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
        dotClass: 'bg-blue-500',
        barClass: 'bg-blue-500',
        isActive: true,
    },
    interview: {
        value: 'interview',
        label: 'Interview',
        badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
        dotClass: 'bg-indigo-500',
        barClass: 'bg-[#0284C7]',
        isActive: true,
    },
    offering: {
        value: 'offering',
        label: 'Offering',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        dotClass: 'bg-amber-500',
        barClass: 'bg-emerald-500',
        isActive: true,
    },
    hired: {
        value: 'hired',
        label: 'Hired',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-emerald-600',
        barClass: 'bg-teal-600',
        isActive: false,
    },
    rejected: {
        value: 'rejected',
        label: 'Rejected',
        badgeClass: 'bg-red-50 text-red-700 border-red-200',
        dotClass: 'bg-red-500',
        barClass: 'bg-red-500',
        isActive: false,
    },
    withdrawn: {
        value: 'withdrawn',
        label: 'Withdrawn',
        badgeClass: 'bg-slate-50 text-slate-500 border-slate-200',
        dotClass: 'bg-slate-400',
        barClass: 'bg-slate-400',
        isActive: false,
    },
};

export const ALL_STATUSES: ApplicationStatus[] = [
    'applied',
    'screening',
    'interview',
    'offering',
    'hired',
    'rejected',
    'withdrawn',
];

export const ACTIVE_STATUSES: ApplicationStatus[] = [
    'applied',
    'screening',
    'interview',
    'offering',
];

export function formatShortDate(dateString: string | null): string {
    if (!dateString) {
        return '—';
    }

    const parsed = new Date(
        dateString.includes('T') ? dateString : `${dateString}T00:00:00`,
    );

    if (Number.isNaN(parsed.getTime())) {
        return dateString;
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(parsed);
}

export function formatTimestamp(isoString: string | null): string {
    if (!isoString) {
        return '—';
    }

    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
        return isoString;
    }

    const datePart = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(parsed);

    const timePart = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(parsed);

    return `${datePart} · ${timePart}`;
}

export function formatInterviewSchedule(
    isoString: string | null,
): string | null {
    if (!isoString) {
        return null;
    }

    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    const weekday = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    }).format(parsed);

    const time = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(parsed);

    return `${weekday} · ${time}`;
}

export function formatRelativeTime(isoString: string): string {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
        return isoString;
    }

    const diffMs = Date.now() - parsed.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) {
        return 'Just now';
    }

    if (diffMinutes < 60) {
        return `${diffMinutes}m ago`;
    }

    if (diffHours < 24) {
        return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    }

    if (diffDays === 1) {
        const timePart = new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(parsed);
        return `Yesterday at ${timePart}`;
    }

    return formatShortDate(isoString);
}

export function toDateTimeLocalValue(isoString: string | null): string {
    if (!isoString) {
        return '';
    }

    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const pad = (n: number): string => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getTodayDateInputValue(): string {
    const now = new Date();
    const pad = (n: number): string => String(n).padStart(2, '0');

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function getCompanyInitials(companyName: string): string {
    const words = companyName.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return 'CO';
    }

    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }

    return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getFirstName(fullName: string): string {
    const trimmed = fullName.trim();
    if (!trimmed) {
        return 'there';
    }

    return trimmed.split(/\s+/)[0];
}

export function getTimeGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
        return 'Good morning';
    }

    if (hour < 18) {
        return 'Good afternoon';
    }

    return 'Good evening';
}
