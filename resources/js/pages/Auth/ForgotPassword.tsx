import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, KeyRound, MailCheck } from 'lucide-react';
import type { FormEvent } from 'react';
import GuestLayout from '@/layouts/GuestLayout';
import { login as loginRoute, register as registerRoute } from '@/routes';
import { email as passwordEmailRoute } from '@/routes/password';

type ForgotPasswordProps = {
    status?: string | null;
    submittedEmail?: string | null;
};

export default function ForgotPassword({
    status,
    submittedEmail,
}: ForgotPasswordProps) {
    const form = useForm({
        email: submittedEmail ?? '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(passwordEmailRoute.url());
    };

    const isSent = Boolean(status);

    return (
        <GuestLayout
            footer={
                <>
                    Don&apos;t have an account?{' '}
                    <Link
                        href={registerRoute.url()}
                        className="font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                    >
                        Create one for free
                    </Link>
                </>
            }
        >
            <Head title="Forgot password" />

            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200 bg-[#F0F9FF] text-[#0284C7]">
                {isSent ? (
                    <MailCheck className="h-5 w-5" />
                ) : (
                    <KeyRound className="h-5 w-5" />
                )}
            </div>

            {isSent ? (
                <div className="mt-4">
                    <h2 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                        Check your email
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        {status}
                    </p>

                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/60 px-3.5 py-3 text-xs text-teal-800">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                        <span>
                            Check your inbox or spam folder
                            {submittedEmail ? ` for ${submittedEmail}` : ''}.
                            The reset link expires in 60 minutes.
                        </span>
                    </div>

                    <div className="mt-5 space-y-3">
                        <button
                            type="button"
                            onClick={() => form.post(passwordEmailRoute.url())}
                            disabled={form.processing || !form.data.email}
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50 disabled:opacity-60"
                        >
                            {form.processing
                                ? 'Resending...'
                                : 'Resend reset link'}
                        </button>

                        <Link
                            href={loginRoute.url()}
                            className="flex items-center justify-center gap-1.5 py-1 text-sm font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to sign in</span>
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="mt-4">
                    <h2 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                        Forgot your password?
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">
                        Enter the email linked to your ApplyAja! account and
                        we&apos;ll send you a reset link.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-semibold text-[#0C1A2E]"
                            >
                                Email address
                            </label>
                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                placeholder="you@example.com"
                                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                            />
                            {form.errors.email && (
                                <p className="mt-1 text-xs text-red-600">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing
                                ? 'Sending link...'
                                : 'Send reset link'}
                        </button>

                        <Link
                            href={loginRoute.url()}
                            className="flex items-center justify-center gap-1.5 pt-1 text-sm font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Back to sign in</span>
                        </Link>
                    </form>
                </div>
            )}
        </GuestLayout>
    );
}
