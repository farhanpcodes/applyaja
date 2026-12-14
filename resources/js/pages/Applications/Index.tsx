import { Head, Link, router } from '@inertiajs/react';
import {
    Briefcase,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Plus,
    Search,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ApplicationFormModal from '@/components/ApplicationFormModal';
import StatusBadge from '@/components/StatusBadge';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    ACTIVE_STATUSES,
    STATUS_META,
    formatShortDate,
} from '@/lib/applications';
import { cn } from '@/lib/utils';
import {
    index as applicationsIndex,
    show as applicationsShow,
} from '@/routes/applications';
import type {
    ApplicationFilters,
    ApplicationStatus,
    PaginatedApplications,
    StatusCounts,
} from '@/types';

type ApplicationsIndexProps = {
    applications: PaginatedApplications;
    counts: StatusCounts;
    filters: ApplicationFilters;
};

export default function ApplicationsIndex({
    applications,
    counts,
    filters,
}: ApplicationsIndexProps) {
    const [newModalOpen, setNewModalOpen] = useState(false);
    const [searchInput, setSearchInput] = useState(filters.search);
    const isInitialMount = useRef(true);

    const navigateWithFilters = (
        overrides: Partial<ApplicationFilters> & { page?: number },
    ): void => {
        const merged = {
            scope: overrides.scope ?? filters.scope,
            status:
                overrides.status !== undefined
                    ? overrides.status
                    : filters.status,
            search:
                overrides.search !== undefined ? overrides.search : searchInput,
            sort: overrides.sort ?? filters.sort,
            per_page: overrides.per_page ?? filters.per_page,
            page: overrides.page ?? 1,
        };

        const query: Record<string, string | number> = {};
        if (merged.scope !== 'active') {
            query.scope = merged.scope;
        }
        if (merged.status) {
            query.status = merged.status;
        }
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.sort !== 'updated_desc') {
            query.sort = merged.sort;
        }
        if (merged.per_page !== 15) {
            query.per_page = merged.per_page;
        }
        if (merged.page > 1) {
            query.page = merged.page;
        }

        router.get(applicationsIndex.url(), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timeout = window.setTimeout(() => {
            if (searchInput !== filters.search) {
                navigateWithFilters({ search: searchInput, page: 1 });
            }
        }, 300);

        return () => window.clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput]);

    const handleClearFilters = (): void => {
        setSearchInput('');
        router.get(
            applicationsIndex.url(),
            {},
            { preserveState: true, replace: true },
        );
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.status !== null ||
        filters.scope !== 'active';

    const pageNumbers = (() => {
        const pages: (number | 'ellipsis')[] = [];
        const { current_page: current, last_page: last } = applications;

        if (last <= 5) {
            for (let i = 1; i <= last; i += 1) {
                pages.push(i);
            }
            return pages;
        }

        pages.push(1);
        if (current > 3) {
            pages.push('ellipsis');
        }

        const start = Math.max(2, current - 1);
        const end = Math.min(last - 1, current + 1);
        for (let i = start; i <= end; i += 1) {
            pages.push(i);
        }

        if (current < last - 2) {
            pages.push('ellipsis');
        }
        pages.push(last);

        return pages;
    })();

    return (
        <AuthenticatedLayout onOpenNewApplication={() => setNewModalOpen(true)}>
            <Head title="Applications" />

            <div className="space-y-5">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h1 className="text-[22px] font-bold tracking-tight text-[#0C1A2E]">
                            Applications
                        </h1>
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                            {counts.total} total
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setNewModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>New Application</span>
                    </button>
                </div>

                {/* Search & Primary Controls */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by company name, position title, or location..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-10 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchInput('');
                                    navigateWithFilters({
                                        search: '',
                                        page: 1,
                                    });
                                }}
                                aria-label="Clear search"
                                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Scope Segmented Switch */}
                        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                            <button
                                type="button"
                                onClick={() =>
                                    navigateWithFilters({
                                        scope: 'active',
                                        status: null,
                                        page: 1,
                                    })
                                }
                                className={cn(
                                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                                    filters.scope === 'active' &&
                                        filters.status === null
                                        ? 'border border-sky-200 bg-[#F0F9FF] text-[#0284C7]'
                                        : 'border border-transparent text-slate-600 hover:text-[#0C1A2E]',
                                )}
                            >
                                Active ({counts.active})
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    navigateWithFilters({
                                        scope: 'closed',
                                        status: null,
                                        page: 1,
                                    })
                                }
                                className={cn(
                                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                                    filters.scope === 'closed' &&
                                        filters.status === null
                                        ? 'border border-sky-200 bg-[#F0F9FF] text-[#0284C7]'
                                        : 'border border-transparent text-slate-600 hover:text-[#0C1A2E]',
                                )}
                            >
                                Archived / Closed ({counts.closed})
                            </button>
                        </div>

                        {/* Sort Selector */}
                        <select
                            aria-label="Sort applications"
                            value={filters.sort}
                            onChange={(e) =>
                                navigateWithFilters({
                                    sort: e.target
                                        .value as ApplicationFilters['sort'],
                                    page: 1,
                                })
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0C1A2E] focus:border-[#0284C7] focus:outline-none"
                        >
                            <option value="updated_desc">
                                Sort: Last Updated
                            </option>
                            <option value="applied_desc">
                                Sort: Applied (Newest)
                            </option>
                            <option value="applied_asc">
                                Sort: Applied (Oldest)
                            </option>
                        </select>

                        {/* Per Page Selector */}
                        <select
                            aria-label="Items per page"
                            value={filters.per_page}
                            onChange={(e) =>
                                navigateWithFilters({
                                    per_page: Number(e.target.value),
                                    page: 1,
                                })
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0C1A2E] focus:border-[#0284C7] focus:outline-none"
                        >
                            {[10, 15, 25, 50].map((size) => (
                                <option key={size} value={size}>
                                    {size} / page
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Status Filter Chips */}
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() =>
                            navigateWithFilters({
                                scope: 'active',
                                status: null,
                                page: 1,
                            })
                        }
                        className={cn(
                            'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                            filters.scope === 'active' &&
                                filters.status === null
                                ? 'border-[#0284C7] bg-[#0284C7] text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                        )}
                    >
                        All Active ({counts.active})
                    </button>

                    {ACTIVE_STATUSES.map((statusValue: ApplicationStatus) => {
                        const isSelected = filters.status === statusValue;

                        return (
                            <button
                                key={statusValue}
                                type="button"
                                onClick={() =>
                                    navigateWithFilters({
                                        scope: 'active',
                                        status: isSelected ? null : statusValue,
                                        page: 1,
                                    })
                                }
                                className={cn(
                                    'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                                    isSelected
                                        ? 'border-[#0284C7] bg-[#0284C7] text-white'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                                )}
                            >
                                {STATUS_META[statusValue].label} (
                                {counts.breakdown[statusValue] ?? 0})
                            </button>
                        );
                    })}

                    <button
                        type="button"
                        onClick={() =>
                            navigateWithFilters({
                                scope: 'closed',
                                status: null,
                                page: 1,
                            })
                        }
                        className={cn(
                            'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                            filters.scope === 'closed' &&
                                filters.status === null
                                ? 'border-[#0284C7] bg-[#0284C7] text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                        )}
                    >
                        Closed ({counts.closed})
                    </button>
                </div>

                {/* Applications Table / List */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    {applications.data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
                                <Briefcase className="h-6 w-6" />
                            </div>
                            <h2 className="mt-4 text-base font-bold text-[#0C1A2E]">
                                {counts.total === 0
                                    ? 'No applications yet'
                                    : 'No matching applications found'}
                            </h2>
                            <p className="mt-1 max-w-sm text-sm text-slate-500">
                                {counts.total === 0
                                    ? 'Log your first job application to start tracking stages and interview notes.'
                                    : 'Try adjusting your search keywords or status filter chips.'}
                            </p>
                            <div className="mt-5 flex items-center gap-3">
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={handleClearFilters}
                                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                                    >
                                        Clear filters
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setNewModalOpen(true)}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0369A1]"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span>New Application</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Table Header (Desktop/Tablet) */}
                            <div className="hidden grid-cols-12 items-center border-b border-slate-200 bg-slate-50/70 px-6 py-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase sm:grid">
                                <div className="col-span-7">
                                    Company &amp; Position
                                </div>
                                <div className="col-span-3 text-right">
                                    Status
                                </div>
                                <div className="col-span-2 text-right">
                                    Applied Date
                                </div>
                            </div>

                            {/* Rows */}
                            <ul className="divide-y divide-slate-100">
                                {applications.data.map((app) => (
                                    <li key={app.id}>
                                        <Link
                                            href={applicationsShow.url(app.id)}
                                            className="grid grid-cols-1 gap-2 px-5 py-4 transition hover:bg-slate-50/80 sm:grid-cols-12 sm:items-center sm:px-6"
                                        >
                                            <div className="min-w-0 sm:col-span-7">
                                                <p className="truncate text-sm font-bold text-[#0C1A2E]">
                                                    {app.company_name}
                                                </p>
                                                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                                                    <span className="truncate">
                                                        {app.position_title}
                                                    </span>
                                                    {app.location && (
                                                        <span className="inline-flex items-center gap-1 text-slate-400">
                                                            <span>·</span>
                                                            <MapPin className="h-3 w-3" />
                                                            <span>
                                                                {app.location}
                                                            </span>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between sm:col-span-5 sm:grid sm:grid-cols-5 sm:items-center">
                                                <div className="sm:col-span-3 sm:text-right">
                                                    <StatusBadge
                                                        status={app.status}
                                                    />
                                                </div>
                                                <div className="text-xs font-medium text-slate-500 tabular-nums sm:col-span-2 sm:text-right">
                                                    {formatShortDate(
                                                        app.applied_at,
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>

                            {/* Pagination Footer */}
                            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/40 px-5 py-3.5 sm:flex-row sm:px-6">
                                <p className="text-xs text-slate-500">
                                    Showing{' '}
                                    <span className="font-semibold text-slate-700">
                                        {applications.from ?? 0}–
                                        {applications.to ?? 0}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-semibold text-slate-700">
                                        {applications.total}
                                    </span>{' '}
                                    {filters.scope === 'closed'
                                        ? 'closed'
                                        : 'active'}{' '}
                                    applications
                                </p>

                                {applications.last_page > 1 && (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={
                                                applications.current_page <= 1
                                            }
                                            onClick={() =>
                                                navigateWithFilters({
                                                    page:
                                                        applications.current_page -
                                                        1,
                                                })
                                            }
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <ChevronLeft className="h-3.5 w-3.5" />
                                            <span>Prev</span>
                                        </button>

                                        {pageNumbers.map((entry, idx) =>
                                            entry === 'ellipsis' ? (
                                                <span
                                                    key={`ellipsis-${idx}`}
                                                    className="px-1.5 text-xs text-slate-400"
                                                >
                                                    …
                                                </span>
                                            ) : (
                                                <button
                                                    key={entry}
                                                    type="button"
                                                    onClick={() =>
                                                        navigateWithFilters({
                                                            page: entry,
                                                        })
                                                    }
                                                    className={cn(
                                                        'min-w-[30px] rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition',
                                                        entry ===
                                                            applications.current_page
                                                            ? 'border-[#0284C7] bg-[#0284C7] text-white'
                                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                                                    )}
                                                >
                                                    {entry}
                                                </button>
                                            ),
                                        )}

                                        <button
                                            type="button"
                                            disabled={
                                                applications.current_page >=
                                                applications.last_page
                                            }
                                            onClick={() =>
                                                navigateWithFilters({
                                                    page:
                                                        applications.current_page +
                                                        1,
                                                })
                                            }
                                            className="inline-flex items-center gap-1 rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <span>Next</span>
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            <ApplicationFormModal
                open={newModalOpen}
                onClose={() => setNewModalOpen(false)}
            />
        </AuthenticatedLayout>
    );
}
