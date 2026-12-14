import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    ExternalLink,
    MapPin,
    Pencil,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import ApplicationFormModal from '@/components/ApplicationFormModal';
import DeleteApplicationModal from '@/components/DeleteApplicationModal';
import StatusBadge from '@/components/StatusBadge';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    ALL_STATUSES,
    STATUS_META,
    formatInterviewSchedule,
    formatShortDate,
    formatTimestamp,
    getCompanyInitials,
} from '@/lib/applications';
import { cn } from '@/lib/utils';
import {
    index as applicationsIndex,
    update as updateApplicationRoute,
} from '@/routes/applications';
import type { ApplicationStatus, JobApplicationDetail } from '@/types';

type ApplicationShowProps = {
    application: JobApplicationDetail;
};

export default function ApplicationShow({ application }: ApplicationShowProps) {
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [updatingStatus, setUpdatingStatus] =
        useState<ApplicationStatus | null>(null);

    const handleQuickStatusChange = (nextStatus: ApplicationStatus): void => {
        if (nextStatus === application.status || updatingStatus !== null) {
            return;
        }

        setUpdatingStatus(nextStatus);
        router.patch(
            updateApplicationRoute.url(application.id),
            { status: nextStatus },
            {
                preserveScroll: true,
                onFinish: () => setUpdatingStatus(null),
            },
        );
    };

    const scheduleLabel = formatInterviewSchedule(application.interview_at);

    return (
        <AuthenticatedLayout>
            <Head
                title={`${application.company_name} — ${application.position_title}`}
            />

            <div className="space-y-5">
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={applicationsIndex.url()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-[#0C1A2E]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Applications</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-[#0C1A2E]">
                            {application.company_name}
                        </span>
                    </Link>

                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => setEditOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0C1A2E] shadow-2xs transition hover:bg-slate-50"
                        >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit Details</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-red-700"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                        </button>
                    </div>
                </div>

                {/* Company Summary Hero Card */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm font-extrabold tracking-tight text-[#0C1A2E]">
                                {getCompanyInitials(application.company_name)}
                            </div>

                            <div className="min-w-0">
                                <h1 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                                    {application.company_name}
                                </h1>
                                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                                    <span>{application.position_title}</span>
                                    {application.location && (
                                        <>
                                            <span className="text-slate-300">
                                                ·
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-slate-500">
                                                <MapPin className="h-3.5 w-3.5" />
                                                <span>
                                                    {application.location}
                                                </span>
                                            </span>
                                        </>
                                    )}
                                    <span className="text-slate-300">·</span>
                                    <span className="text-slate-500">
                                        Applied{' '}
                                        {formatShortDate(
                                            application.applied_at,
                                        )}
                                    </span>
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-4">
                                    {application.job_url && (
                                        <a
                                            href={application.job_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            <span className="max-w-xs truncate sm:max-w-md">
                                                {application.job_url}
                                            </span>
                                        </a>
                                    )}

                                    {scheduleLabel && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-[#F0F9FF] px-2.5 py-0.5 text-xs font-semibold text-[#0284C7]">
                                            <CalendarClock className="h-3.5 w-3.5" />
                                            <span>
                                                Interview: {scheduleLabel}
                                            </span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="shrink-0">
                            <StatusBadge status={application.status} />
                        </div>
                    </div>
                </section>

                {/* 1-Click Pipeline Status Transitions */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                        Update Pipeline Status (Atomically Logs History)
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-2">
                        {ALL_STATUSES.map((statusKey) => {
                            const isCurrent = application.status === statusKey;
                            const isUpdating = updatingStatus === statusKey;

                            return (
                                <button
                                    key={statusKey}
                                    type="button"
                                    disabled={updatingStatus !== null}
                                    onClick={() =>
                                        handleQuickStatusChange(statusKey)
                                    }
                                    className={cn(
                                        'rounded-lg border px-4 py-2 text-xs font-semibold transition',
                                        isCurrent
                                            ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0284C7] ring-1 ring-[#0284C7]/25'
                                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white',
                                        isUpdating && 'opacity-60',
                                    )}
                                >
                                    {isUpdating
                                        ? 'Updating...'
                                        : STATUS_META[statusKey].label}
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Notes + Immutable Audit History */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Interview & Preparation Notes */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                Interview &amp; Preparation Notes
                            </h2>
                            <button
                                type="button"
                                onClick={() => setEditOpen(true)}
                                className="text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                            >
                                {application.notes ? 'Edit notes' : 'Add notes'}
                            </button>
                        </div>

                        {application.notes ? (
                            <div className="mt-4 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                                {application.notes}
                            </div>
                        ) : (
                            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
                                <p className="text-sm font-medium text-slate-600">
                                    No notes added yet
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Store recruiter contacts, salary
                                    expectations, technical topics, or questions
                                    to ask.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setEditOpen(true)}
                                    className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                                >
                                    Add preparation notes
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Strict Immutable Status Audit Timeline */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                Status History
                            </h2>
                            <span className="text-xs font-medium text-slate-400">
                                {application.histories.length}{' '}
                                {application.histories.length === 1
                                    ? 'entry'
                                    : 'entries'}
                            </span>
                        </div>

                        <ol className="mt-4 space-y-4">
                            {application.histories.map((entry) => (
                                <li
                                    key={entry.id}
                                    className="flex items-start gap-3"
                                >
                                    <span
                                        className={cn(
                                            'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                                            STATUS_META[entry.new_status]
                                                .dotClass,
                                        )}
                                    />
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#0C1A2E]">
                                            {entry.old_status
                                                ? `${STATUS_META[entry.old_status].label} → ${STATUS_META[entry.new_status].label}`
                                                : `Created (${STATUS_META[entry.new_status].label})`}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {formatTimestamp(entry.changed_at)}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>
            </div>

            <ApplicationFormModal
                open={editOpen}
                onClose={() => setEditOpen(false)}
                application={application}
            />

            <DeleteApplicationModal
                open={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                application={application}
            />
        </AuthenticatedLayout>
    );
}
