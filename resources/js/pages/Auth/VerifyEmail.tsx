import { Head, router, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Mail, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import GuestLayout from '@/layouts/GuestLayout';
import { logout as logoutRoute } from '@/routes';
import { send as verificationSendRoute } from '@/routes/verification';

type VerifyEmailProps = {
    status?: string | null;
};

export default function VerifyEmail({ status }: VerifyEmailProps) {
    const { auth } = usePage().props;
    const form = useForm({});
    const [dismissedBanner, setDismissedBanner] = useState(false);

    const showSentBanner =
        status === 'verification-link-sent' && !dismissedBanner;

    const handleResend = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setDismissedBanner(false);
        form.post(verificationSendRoute.url());
    };

    const handleLogout = (): void => {
        router.post(logoutRoute.url());
    };

    return (
        <GuestLayout
            footer={
                <span className="text-xs text-slate-500">
                    Signed up with Google? Your email is verified automatically.
                </span>
            }
        >
            <Head title="Verify your email" />

            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200 bg-[#F0F9FF] text-[#0284C7]">
                <Mail className="h-5 w-5" />
            </div>

            <div className="mt-4">
                <h2 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                    Verify your email
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    Almost there! Click the verification link we sent to{' '}
                    <span className="font-medium text-slate-700">
                        {auth.user?.email}
                    </span>{' '}
                    to activate your ApplyAja! workspace.
                </p>
            </div>

            {showSentBanner && (
                <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-3">
                    <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                        <div>
                            <p className="text-xs font-semibold text-teal-900">
                                Verification link sent
                            </p>
                            <p className="mt-0.5 text-xs text-teal-700">
                                Check your inbox or spam folder for the link.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setDismissedBanner(true)}
                        aria-label="Dismiss"
                        className="text-teal-500 transition hover:text-teal-700"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            <form onSubmit={handleResend} className="mt-5 space-y-3">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="w-full rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing
                        ? 'Sending...'
                        : 'Resend verification email'}
                </button>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                >
                    Change email or sign out
                </button>
            </form>
        </GuestLayout>
    );
}
