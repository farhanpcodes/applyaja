import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import GuestLayout from '@/layouts/GuestLayout';
import { cn } from '@/lib/utils';
import { login as loginRoute } from '@/routes';
import { redirect as googleRedirectRoute } from '@/routes/auth/google';
import { store as registerStoreRoute } from '@/routes/register';

type RegisterProps = {
    googleEnabled: boolean;
};

export default function Register({ googleEnabled }: RegisterProps) {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.post(registerStoreRoute.url(), {
            onFinish: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout
            footer={
                <>
                    Already have an account?{' '}
                    <Link
                        href={loginRoute.url()}
                        className="font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                    >
                        Sign in
                    </Link>
                </>
            }
        >
            <Head title="Create account" />

            <div>
                <h2 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                    Create your account
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Apply, Grow, Connect — free for early careers.
                </p>
            </div>

            {googleEnabled && (
                <>
                    <div className="mt-5">
                        <a
                            href={googleRedirectRoute.url()}
                            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                        >
                            <span className="font-extrabold text-[#0284C7]">
                                G
                            </span>
                            <span>Continue with Google</span>
                        </a>
                    </div>

                    <div className="relative my-5 flex items-center">
                        <div className="flex-1 border-t border-slate-200" />
                        <span className="px-3 text-xs text-slate-400">
                            or register with email
                        </span>
                        <div className="flex-1 border-t border-slate-200" />
                    </div>
                </>
            )}

            <form
                onSubmit={handleSubmit}
                className={cn('space-y-4', !googleEnabled && 'mt-5')}
            >
                <div>
                    <label
                        htmlFor="name"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        Full name
                    </label>
                    <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        placeholder="Farhan Pratama"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.name && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.name}
                        </p>
                    )}
                </div>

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
                        onChange={(e) => form.setData('email', e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.email && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.email}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="password"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        Password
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
                        placeholder="Minimum 8 characters"
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.password && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.password}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="password_confirmation"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        Confirm password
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
                        placeholder="Re-enter password"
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
                    {form.processing ? 'Creating account...' : 'Create account'}
                </button>
            </form>
        </GuestLayout>
    );
}
