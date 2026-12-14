import type { ReactNode } from 'react';
import ApplyAjaLogo from '@/components/ApplyAjaLogo';
import ToastContainer from '@/components/ToastContainer';

type GuestLayoutProps = {
    children: ReactNode;
    footer?: ReactNode;
};

export default function GuestLayout({ children, footer }: GuestLayoutProps) {
    return (
        <div className="flex min-h-screen bg-[#F8FAFC]">
            {/* Left Desktop Brand Panel */}
            <aside className="auth-ocean-gradient hidden w-[43%] shrink-0 flex-col justify-between p-10 text-white lg:flex xl:p-14">
                <div>
                    <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-sky-100 uppercase backdrop-blur-xs">
                        APPLYAJA! · PERSONAL CAREER WORKSPACE
                    </span>
                </div>

                <div className="max-w-md space-y-6">
                    <div className="space-y-3">
                        <h1 className="text-4xl leading-[1.15] font-extrabold tracking-tight text-white">
                            Track every application with calm clarity.
                        </h1>
                        <p className="text-[15px] leading-relaxed text-sky-100/85">
                            Log roles in seconds, monitor every interview stage,
                            and keep preparation notes organized in one focused
                            workspace.
                        </p>
                    </div>

                    {/* Glassmorphic Live Pipeline Snapshot */}
                    <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-sky-100">
                                Live pipeline snapshot
                            </span>
                            <span className="rounded-full border border-teal-300/30 bg-teal-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
                                Active workspace
                            </span>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-4">
                            <div>
                                <div className="text-2xl font-extrabold tracking-tight text-white">
                                    100
                                </div>
                                <div className="mt-0.5 text-xs text-sky-100/75">
                                    Active apps
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl font-extrabold tracking-tight text-[#2DD4BF]">
                                    14
                                </div>
                                <div className="mt-0.5 text-xs text-sky-100/75">
                                    Interviews
                                </div>
                            </div>
                            <div>
                                <div className="text-2xl font-extrabold tracking-tight text-[#FBBF24]">
                                    3
                                </div>
                                <div className="mt-0.5 text-xs text-sky-100/75">
                                    Offers
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 flex h-2 w-full gap-1.5 overflow-hidden rounded-full">
                            <div className="h-full w-[58%] rounded-full bg-sky-400" />
                            <div className="h-full w-[26%] rounded-full bg-[#2DD4BF]" />
                            <div className="h-full w-[16%] rounded-full bg-[#F59E0B]" />
                        </div>
                    </div>
                </div>

                <p className="text-xs text-sky-100/65">
                    ApplyAja! v0.1 · Built for calm, structured job hunting
                </p>
            </aside>

            {/* Right Content Area */}
            <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
                <div className="w-full max-w-[420px]">
                    <div className="mb-7 flex justify-center">
                        <ApplyAjaLogo className="h-8 w-auto" />
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                        {children}
                    </div>

                    {footer && (
                        <div className="mt-5 text-center text-sm text-slate-500">
                            {footer}
                        </div>
                    )}
                </div>
            </main>

            <ToastContainer />
        </div>
    );
}
