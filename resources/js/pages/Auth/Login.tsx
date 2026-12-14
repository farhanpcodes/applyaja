import { Head, Link, useForm } from '@inertiajs/react';
import { AlertCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import GuestLayout from '@/layouts/GuestLayout';
import { cn } from '@/lib/utils';
import { register as registerRoute } from '@/routes';
import { redirect as googleRedirectRoute } from '@/routes/auth/google';
import { store as loginStoreRoute } from '@/routes/login';
import { request as passwordRequestRoute } from '@/routes/password';

type LoginProps = {
    status?: string | null;
    googleEnabled: boolean;
};

export default function Login({ status, googleEnabled }: LoginProps) {
    const [retryAfter, setRetryAfter] = useState<number>(0);
    const [rateLimitBannerVisible, setRateLimitBannerVisible] = useState(false);

    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        if (retryAfter <= 0) {
            return;
        }

        const timer = window.setInterval(() => {
            setRetryAfter((prev) => {
                if (prev <= 1) {
                    setRateLimitBannerVisible(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => window.clearInterval(timer);
    }, [retryAfter]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        if (retryAfter > 0) {
            return;
        }

        form.post(loginStoreRoute.url(), {
            onFinish: () => form.reset('password'),
            onHttpException: (response) => {
                if (response.status === 429) {
                    const headerSeconds = Number(
                        response.headers?.['retry-after'] ?? 60,
                    );
                    setRetryAfter(
                        Number.isFinite(headerSeconds) && headerSeconds > 0
                            ? headerSeconds
                            : 60,
                    );
                    setRateLimitBannerVisible(true);
                    return false;
                }
                return undefined;
            },
        });
    };

    const isLocked = retryAfter > 0;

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
            <Head title="Sign in" />

            <div>
                <h2 className="text-xl font-bold tracking-tight text-[#0C1A2E]">
                    Welcome back
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Sign in to your ApplyAja! career workspace.
                </p>
            </div>

            {status && (
                <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs font-medium text-teal-800">
                    {status}
                </div>
            )}

            {rateLimitBannerVisible && isLocked && (
                <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3">
                    <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        <div>
                            <p className="text-xs font-semibold text-red-800">
                                Too many login attempts
                            </p>
                            <p className="mt-0.5 text-xs text-red-700">
                                Please wait {retryAfter} seconds before trying
                                again.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setRateLimitBannerVisible(false)}
                        aria-label="Dismiss alert"
                        className="text-red-400 transition hover:text-red-600"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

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
                            or continue with email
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
                        className={cn(
                            'mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:ring-2 focus:outline-none',
                            form.errors.email
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                                : 'border-slate-200 focus:border-[#0284C7] focus:ring-[#0284C7]/15',
                        )}
                    />
                    {form.errors.email && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.email}
                        </p>
                    )}
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="password"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Password
                        </label>
                        <Link
                            href={passwordRequestRoute.url()}
                            className="text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={form.data.password}
                        onChange={(e) =>
                            form.setData('password', e.target.value)
                        }
                        placeholder="••••••••••••"
                        className={cn(
                            'mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:ring-2 focus:outline-none',
                            form.errors.password
                                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                                : 'border-slate-200 focus:border-[#0284C7] focus:ring-[#0284C7]/15',
                        )}
                    />
                    {form.errors.password && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.password}
                        </p>
                    )}
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input
                        type="checkbox"
                        checked={form.data.remember}
                        onChange={(e) =>
                            form.setData('remember', e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#0284C7] focus:ring-[#0284C7]"
                    />
                    <span>Keep me signed in</span>
                </label>

                <button
                    type="submit"
                    disabled={form.processing || isLocked}
                    className={cn(
                        'w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition',
                        isLocked
                            ? 'cursor-not-allowed bg-slate-400'
                            : 'bg-[#0284C7] hover:bg-[#0369A1] active:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60',
                    )}
                >
                    {isLocked
                        ? `Try again in ${retryAfter}s`
                        : form.processing
                          ? 'Signing in...'
                          : 'Sign in to ApplyAja!'}
                </button>
            </form>
        </GuestLayout>
    );
}
