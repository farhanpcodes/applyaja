import { Link, router, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Briefcase,
    CalendarCheck2,
    LayoutGrid,
    LogOut,
    Plus,
    User as UserIcon,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import ApplicationFormModal from '@/components/ApplicationFormModal';
import ApplyAjaLogo from '@/components/ApplyAjaLogo';
import ToastContainer from '@/components/ToastContainer';
import UserAvatar from '@/components/UserAvatar';
import { cn } from '@/lib/utils';
import { dashboard, logout } from '@/routes';
import { index as applicationsIndex } from '@/routes/applications';
import { edit as profileEdit } from '@/routes/profile';

type AuthenticatedLayoutProps = {
    children: ReactNode;
    onOpenNewApplication?: () => void;
};

export default function AuthenticatedLayout({
    children,
    onOpenNewApplication,
}: AuthenticatedLayoutProps) {
    const page = usePage();
    const { auth, workspace } = page.props;
    const user = auth.user;
    const currentUrl = page.url;

    const [mobileModalOpen, setMobileModalOpen] = useState(false);

    const isDashboard = currentUrl.startsWith('/dashboard');
    const isApplications = currentUrl.startsWith('/applications');
    const isProfile = currentUrl.startsWith('/profile');

    const handleLogout = (): void => {
        router.post(logout.url());
    };

    const handleMobileNewClick = (): void => {
        if (onOpenNewApplication) {
            onOpenNewApplication();
        } else {
            setMobileModalOpen(true);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0C1A2E]">
            {/* Mobile & Tablet Topbar */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
                <Link href={dashboard.url()} className="flex items-center">
                    <ApplyAjaLogo className="h-7 w-auto" />
                </Link>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleMobileNewClick}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985]"
                    >
                        <Plus className="h-4 w-4" />
                        <span>New</span>
                    </button>

                    {user && (
                        <Link
                            href={profileEdit.url()}
                            aria-label="Open profile and settings"
                            className="rounded-full ring-2 ring-transparent transition hover:ring-sky-200"
                        >
                            <UserAvatar
                                avatarUrl={user.avatar_url}
                                initials={user.initials}
                                name={user.name}
                                size="sm"
                            />
                        </Link>
                    )}
                </div>
            </header>

            <div className="flex min-h-screen">
                {/* Desktop Fixed Left Sidebar */}
                <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 lg:flex">
                    <div className="space-y-6">
                        <Link
                            href={dashboard.url()}
                            className="inline-flex items-center px-2"
                        >
                            <ApplyAjaLogo className="h-7 w-auto" />
                        </Link>

                        {/* Workspace Section */}
                        <nav
                            aria-label="Workspace navigation"
                            className="space-y-1"
                        >
                            <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                Workspace · v0.1
                            </p>

                            <Link
                                href={dashboard.url()}
                                className={cn(
                                    'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                    isDashboard
                                        ? 'border border-sky-200/80 bg-[#F0F9FF] font-semibold text-[#0284C7]'
                                        : 'border border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#0C1A2E]',
                                )}
                            >
                                <span className="flex items-center gap-2.5">
                                    <LayoutGrid className="h-4 w-4" />
                                    <span>Dashboard</span>
                                </span>
                            </Link>

                            <Link
                                href={applicationsIndex.url()}
                                className={cn(
                                    'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                    isApplications
                                        ? 'border border-sky-200/80 bg-[#F0F9FF] font-semibold text-[#0284C7]'
                                        : 'border border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#0C1A2E]',
                                )}
                            >
                                <span className="flex items-center gap-2.5">
                                    <Briefcase className="h-4 w-4" />
                                    <span>Applications</span>
                                </span>
                                <span
                                    className={cn(
                                        'text-xs font-semibold tabular-nums',
                                        isApplications
                                            ? 'text-[#0284C7]'
                                            : 'text-slate-400',
                                    )}
                                >
                                    {workspace.applicationsCount}
                                </span>
                            </Link>

                            <Link
                                href={profileEdit.url()}
                                className={cn(
                                    'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                    isProfile
                                        ? 'border border-sky-200/80 bg-[#F0F9FF] font-semibold text-[#0284C7]'
                                        : 'border border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#0C1A2E]',
                                )}
                            >
                                <span className="flex items-center gap-2.5">
                                    <UserIcon className="h-4 w-4" />
                                    <span>Profile & Settings</span>
                                </span>
                            </Link>
                        </nav>

                        {/* Roadmap Modules */}
                        <div className="space-y-1">
                            <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                Roadmap Modules
                            </p>

                            {[
                                {
                                    label: 'Planner',
                                    version: 'v0.2',
                                    icon: CalendarCheck2,
                                },
                                {
                                    label: 'Journals',
                                    version: 'v0.2',
                                    icon: BookOpen,
                                },
                                {
                                    label: 'Community',
                                    version: 'v1.0',
                                    icon: Users,
                                },
                            ].map(({ label, version, icon: Icon }) => (
                                <div
                                    key={label}
                                    title={`${label} is planned for ${version}`}
                                    className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2 text-sm text-slate-400 select-none"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Icon className="h-4 w-4" />
                                        <span>{label}</span>
                                    </span>
                                    <span className="text-[11px] font-medium text-slate-400">
                                        {version}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pinned Bottom User Card */}
                    {user && (
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                            <Link
                                href={profileEdit.url()}
                                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-0.5 transition hover:opacity-85"
                            >
                                <UserAvatar
                                    avatarUrl={user.avatar_url}
                                    initials={user.initials}
                                    name={user.name}
                                    size="md"
                                />
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-[#0C1A2E]">
                                        {user.name}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-500">
                                        Profile & settings
                                    </p>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                title="Sign out"
                                aria-label="Sign out"
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-[#0C1A2E]"
                            >
                                <LogOut className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </aside>

                {/* Main Content Area */}
                <main className="min-w-0 flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-10 lg:py-8">
                    <div className="mx-auto w-full max-w-[1140px]">
                        {children}
                    </div>
                </main>
            </div>

            {/* Mobile & Tablet Bottom Navigation */}
            <nav
                aria-label="Mobile navigation"
                className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white lg:hidden"
            >
                <Link
                    href={dashboard.url()}
                    className={cn(
                        'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition',
                        isDashboard
                            ? 'font-semibold text-[#0C1A2E]'
                            : 'text-slate-500',
                    )}
                >
                    <LayoutGrid className="h-5 w-5" />
                    <span>Dashboard</span>
                </Link>

                <Link
                    href={applicationsIndex.url()}
                    className={cn(
                        'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition',
                        isApplications
                            ? 'font-semibold text-[#0C1A2E]'
                            : 'text-slate-500',
                    )}
                >
                    <Briefcase className="h-5 w-5" />
                    <span>Applications</span>
                </Link>

                <div
                    className="flex cursor-not-allowed flex-col items-center justify-center gap-1 py-2.5 text-[11px] text-slate-400 select-none"
                    title="Coming in v0.2"
                >
                    <CalendarCheck2 className="h-5 w-5" />
                    <span>Planner (v0.2)</span>
                </div>

                <Link
                    href={profileEdit.url()}
                    className={cn(
                        'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition',
                        isProfile
                            ? 'font-semibold text-[#0C1A2E]'
                            : 'text-slate-500',
                    )}
                >
                    <UserIcon className="h-5 w-5" />
                    <span>Profile</span>
                </Link>
            </nav>

            {!onOpenNewApplication && (
                <ApplicationFormModal
                    open={mobileModalOpen}
                    onClose={() => setMobileModalOpen(false)}
                />
            )}

            <ToastContainer />
        </div>
    );
}
