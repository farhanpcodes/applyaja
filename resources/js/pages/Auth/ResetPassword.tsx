import { Head, Link, useForm } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import type { FormEvent } from 'react';
import GuestLayout from '@/layouts/GuestLayout';
import { cn } from '@/lib/utils';
import { login as loginRoute } from '@/routes';
import { store as passwordStoreRoute } from '@/routes/password';

type ResetPasswordProps = {
    token: string;
    email: string;
};

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const hasMinLength = form.data.password.length >= 8;
    const hasLetterAndNumber =
        /[a-zA-Z]/.test(form.data.password) && /\d/.test(form.data.password);
    const confirmationMatches =
        form.data.password.length > 0 &&
        form.data.password === form.data.password_confirmation;

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(passwordStoreRoute.url(), {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout
            footer={
                <>
                    Remembered your password?{' '}
                    <Link
                        href={loginRoute.url()}
                        className="font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                    >
                        Sign in
                    </Link>
                </>
            }
        >
            <Head title="Set a new password" />

            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200 bg-[#F0F9FF] text-[#0284C7]">
                <Lock className="h-5 w-5" />
            </div>

            <div className="mt-4">
                <h2 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                    Set a new password
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Create a strong password for{' '}
                    <span className="font-medium text-slate-700">
                        {email || 'your account'}
                    </span>
                    .
                </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {form.errors.email && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {form.errors.email}
                    </div>
                )}

                <div>
                    <label
                        htmlFor="password"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        New password
                    </label>
                    <input
                        id="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        placeholder="••••••••••••"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.password && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.password}
                        </p>
                    )}
                </div>

                {/* Live Password Strength Checklist */}
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-3 text-xs">
                    {[
                        {
                            ok: hasMinLength,
                            text: 'At least 8 characters',
                        },
                        {
                            ok: hasLetterAndNumber,
                            text: 'Includes a letter and a number',
                        },
                        {
                            ok: confirmationMatches,
                            text: 'Confirmation matches new password',
                        },
                    ].map(({ ok, text }) => (
                        <div
                            key={text}
                            className={cn(
                                'flex items-center gap-2 font-medium transition',
                                ok ? 'text-emerald-700' : 'text-slate-500',
                            )}
                        >
                            <span
                                className={cn(
                                    'h-1.5 w-1.5 rounded-full',
                                    ok ? 'bg-emerald-500' : 'bg-slate-300',
                                )}
                            />
                            <span>{text}</span>
                        </div>
                    ))}
                </div>

                <div>
                    <label
                        htmlFor="password_confirmation"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        Confirm new password
                    </label>
                    <input
                        id="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={form.data.password_confirmation}
                        onChange={(e) =>
                            form.setData(
                                'password_confirmation',
                                e.target.value,
                            )
                        }
                        placeholder="Re-enter new password"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.password_confirmation && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.password_confirmation}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={form.processing}
                    className="w-full rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {form.processing ? 'Updating...' : 'Update password'}
                </button>
            </form>
        </GuestLayout>
    );
}
