import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Briefcase, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import ApplicationFormModal from '@/components/ApplicationFormModal';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    ALL_STATUSES,
    STATUS_META,
    formatInterviewSchedule,
    formatRelativeTime,
    getFirstName,
    getTimeGreeting,
} from '@/lib/applications';
import { cn } from '@/lib/utils';
import {
    index as applicationsIndex,
    show as applicationsShow,
} from '@/routes/applications';
import type {
    ActiveInterview,
    DashboardKpis,
    RecentTransition,
    StatusBreakdown,
} from '@/types';

type DashboardProps = {
    kpis: DashboardKpis;
    breakdown: StatusBreakdown;
    recentTransitions: RecentTransition[];
    activeInterviews: ActiveInterview[];
    hasStatusTransition: boolean;
};

export default function Dashboard({
    kpis,
    breakdown,
    recentTransitions,
    activeInterviews,
    hasStatusTransition,
}: DashboardProps) {
    const { auth } = usePage().props;
    const [newAppOpen, setNewAppOpen] = useState(false);

    const firstName = getFirstName(auth.user?.name ?? '');
    const isEmptyWorkspace = kpis.total === 0;
    const greeting = getTimeGreeting();

    const onboardingCompletedCount =
        (auth.user?.email_verified_at ? 1 : 0) +
        (kpis.total > 0 ? 1 : 0) +
        (hasStatusTransition ? 1 : 0);

    const heroTitle = isEmptyWorkspace
        ? `Welcome to ApplyAja!, ${firstName}!`
        : `${greeting}, ${firstName}!`;

    const heroSubtitle = isEmptyWorkspace
        ? 'Your calm career workspace is ready. Start by logging your very first job application today.'
        : kpis.interviews_scheduled_soon > 0 || kpis.offerings > 0
          ? `You have ${kpis.interviews_scheduled_soon} upcoming ${kpis.interviews_scheduled_soon === 1 ? 'interview' : 'interviews'} and ${kpis.offerings} active ${kpis.offerings === 1 ? 'offer' : 'offers'}. Keep the momentum going!`
          : `You are tracking ${kpis.active_apps} active ${kpis.active_apps === 1 ? 'application' : 'applications'}. Stay consistent and keep moving forward!`;

    return (
        <AuthenticatedLayout onOpenNewApplication={() => setNewAppOpen(true)}>
            <Head title="Dashboard" />

            <div className="space-y-6">
                {/* Welcome Hero Banner */}
                <section className="hero-ocean-gradient relative overflow-hidden rounded-2xl px-6 py-7 text-white shadow-xs sm:px-8 sm:py-8">
                    <div className="relative z-10 max-w-xl pr-24 sm:pr-44">
                        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[26px]">
                            {heroTitle}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-sky-100/90">
                            {heroSubtitle}
                        </p>
                    </div>

                    <img
                        src="/images/welcome-peeking-memphis.png"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2 bottom-0 h-28 w-auto object-contain select-none sm:right-6 sm:h-36"
                    />
                </section>

                {/* 4 KPI Cards */}
                <section
                    aria-label="Key pipeline metrics"
                    className="grid grid-cols-2 gap-4 lg:grid-cols-4"
                >
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Active Apps
                        </p>
                        <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#0C1A2E] tabular-nums">
                            {kpis.active_apps}
                        </p>
                        <p
                            className={cn(
                                'mt-1.5 text-xs font-medium',
                                kpis.added_this_week > 0
                                    ? 'text-[#0D9488]'
                                    : 'text-slate-500',
                            )}
                        >
                            {kpis.total === 0
                                ? 'None yet'
                                : `+${kpis.added_this_week} this week`}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Interviews
                        </p>
                        <p
                            className={cn(
                                'mt-2 text-3xl font-extrabold tracking-tight tabular-nums',
                                kpis.interviews > 0
                                    ? 'text-[#0284C7]'
                                    : 'text-[#0C1A2E]',
                            )}
                        >
                            {kpis.interviews}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-500">
                            {kpis.total === 0
                                ? '0 scheduled'
                                : `${kpis.interviews_scheduled_soon} scheduled soon`}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Offerings
                        </p>
                        <p
                            className={cn(
                                'mt-2 text-3xl font-extrabold tracking-tight tabular-nums',
                                kpis.offerings > 0
                                    ? 'text-emerald-600'
                                    : 'text-[#0C1A2E]',
                            )}
                        >
                            {kpis.offerings}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-500">
                            {kpis.offerings > 0
                                ? `${kpis.offerings} active ${kpis.offerings === 1 ? 'offer' : 'offers'}`
                                : 'Keep applying'}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Response Rate
                        </p>
                        <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#0C1A2E] tabular-nums">
                            {kpis.response_rate === null
                                ? '—'
                                : `${kpis.response_rate}%`}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-500">
                            {kpis.total === 0
                                ? 'Needs 1+ app'
                                : `${kpis.interviews} of ${kpis.total} in interview`}
                        </p>
                    </div>
                </section>

                {/* Empty Onboarding Workspace OR Populated Dashboard Grid */}
                {isEmptyWorkspace ? (
                    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center lg:col-span-8">
                            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-sky-200 bg-[#F0F9FF] text-[#0284C7]">
                                <Briefcase className="h-6 w-6" />
                            </div>
                            <h2 className="mt-4 text-lg font-bold tracking-tight text-[#0C1A2E]">
                                Start tracking your job search
                            </h2>
                            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                                Log companies, job URLs, and interview prep
                                notes in one calm workspace. Every status change
                                is automatically archived in your audit
                                timeline.
                            </p>
                            <button
                                type="button"
                                onClick={() => setNewAppOpen(true)}
                                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985]"
                            >
                                <Plus className="h-4 w-4" />
                                <span>New Application</span>
                            </button>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
                            <h3 className="text-[15px] font-semibold text-[#0C1A2E]">
                                Quick-Start Onboarding (
                                {onboardingCompletedCount}/3 Complete)
                            </h3>

                            <ul className="mt-4 space-y-2.5 text-sm">
                                <li className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 font-medium text-emerald-800">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                    <span>1. Account verified</span>
                                </li>
                                <li
                                    className={cn(
                                        'flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 font-medium',
                                        kpis.total > 0
                                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                                            : 'border-sky-200 bg-[#F0F9FF] text-[#0C1A2E]',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'h-2 w-2 rounded-full',
                                            kpis.total > 0
                                                ? 'bg-emerald-500'
                                                : 'bg-[#0284C7]',
                                        )}
                                    />
                                    <span>2. Log first app</span>
                                </li>
                                <li
                                    className={cn(
                                        'flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 font-medium',
                                        hasStatusTransition
                                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                                            : 'border-slate-200 bg-slate-50 text-slate-500',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'h-2 w-2 rounded-full',
                                            hasStatusTransition
                                                ? 'bg-emerald-500'
                                                : 'bg-slate-300',
                                        )}
                                    />
                                    <span>3. Track status</span>
                                </li>
                            </ul>
                        </div>
                    </section>
                ) : (
                    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Left Column (8 cols) */}
                        <div className="space-y-6 lg:col-span-8">
                            {/* Pipeline Breakdown */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                        Application Pipeline Breakdown
                                    </h2>
                                    <Link
                                        href={applicationsIndex.url()}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                                    >
                                        <span>Open full list</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>

                                <div className="mt-4 flex h-2.5 w-full gap-1 overflow-hidden rounded-full bg-slate-100">
                                    {ALL_STATUSES.map((statusKey) => {
                                        const count = breakdown[statusKey] ?? 0;
                                        if (count === 0) {
                                            return null;
                                        }
                                        const percentage =
                                            (count / kpis.total) * 100;

                                        return (
                                            <div
                                                key={statusKey}
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                                title={`${STATUS_META[statusKey].label}: ${count}`}
                                                className={cn(
                                                    'h-full rounded-full transition-all',
                                                    STATUS_META[statusKey]
                                                        .barClass,
                                                )}
                                            />
                                        );
                                    })}
                                </div>

                                <p className="mt-3 flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500">
                                    {ALL_STATUSES.map((statusKey, index) => (
                                        <span key={statusKey}>
                                            {index > 0 && (
                                                <span className="mr-2 text-slate-300">
                                                    ·
                                                </span>
                                            )}
                                            {STATUS_META[statusKey].label}{' '}
                                            <span className="font-semibold text-slate-700 tabular-nums">
                                                {breakdown[statusKey] ?? 0}
                                            </span>
                                        </span>
                                    ))}
                                </p>
                            </div>

                            {/* Recent Status Transitions */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                                <div className="flex items-center justify-between gap-2">
                                    <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                        Recent Status Transitions
                                    </h2>
                                    <Link
                                        href={applicationsIndex.url()}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                                    >
                                        <span>View all</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>

                                {recentTransitions.length === 0 ? (
                                    <p className="mt-4 text-sm text-slate-500">
                                        No status activity recorded yet.
                                    </p>
                                ) : (
                                    <div className="mt-4 space-y-3">
                                        {recentTransitions.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-[#0C1A2E]">
                                                        {item.company_name} —{' '}
                                                        {item.position_title}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {item.old_status
                                                            ? `${STATUS_META[item.old_status].label} → ${STATUS_META[item.new_status].label}`
                                                            : `Application Created (${STATUS_META[item.new_status].label})`}{' '}
                                                        (
                                                        {formatRelativeTime(
                                                            item.changed_at,
                                                        )}
                                                        )
                                                    </p>
                                                </div>

                                                <Link
                                                    href={applicationsShow.url(
                                                        item.job_application_id,
                                                    )}
                                                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0369A1]"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                    <span>Edit Status</span>
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Active Interviews — Quick Prep Notes */}
                        <div className="lg:col-span-4">
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                                <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                    Active Interviews — Quick Prep Notes
                                </h2>

                                {activeInterviews.length === 0 ? (
                                    <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center">
                                        <p className="text-sm font-medium text-slate-600">
                                            No active interviews yet
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Move an application to Interview
                                            stage to pin prep notes here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="mt-4 space-y-3.5">
                                        {activeInterviews.map((interview) => {
                                            const scheduleLabel =
                                                formatInterviewSchedule(
                                                    interview.interview_at,
                                                );

                                            return (
                                                <div
                                                    key={interview.id}
                                                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                                                >
                                                    <p className="text-sm font-semibold text-[#0C1A2E]">
                                                        {interview.company_name}{' '}
                                                        ·{' '}
                                                        {
                                                            interview.position_title
                                                        }
                                                    </p>

                                                    {scheduleLabel && (
                                                        <p className="mt-1 text-xs font-medium text-[#0284C7]">
                                                            {scheduleLabel}
                                                        </p>
                                                    )}

                                                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed whitespace-pre-line text-slate-600">
                                                        {interview.notes ||
                                                            'No interview notes yet. Open to jot down prep questions.'}
                                                    </p>

                                                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5">
                                                        <span className="text-xs font-semibold text-[#0D9488]">
                                                            Interview Stage
                                                        </span>
                                                        <Link
                                                            href={applicationsShow.url(
                                                                interview.id,
                                                            )}
                                                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                                                        >
                                                            <span>
                                                                Open notes
                                                            </span>
                                                            <ArrowRight className="h-3 w-3" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                )}
            </div>

            <ApplicationFormModal
                open={newAppOpen}
                onClose={() => setNewAppOpen(false)}
            />
        </AuthenticatedLayout>
    );
}
