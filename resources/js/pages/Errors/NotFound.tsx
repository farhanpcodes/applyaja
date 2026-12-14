import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Compass } from 'lucide-react';
import ApplyAjaLogo from '@/components/ApplyAjaLogo';
import { dashboard } from '@/routes';

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
            <Head title="404 Not Found" />

            <ApplyAjaLogo className="mb-8 h-8 w-auto" />

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-sky-200 bg-[#F0F9FF] text-[#0284C7]">
                    <Compass className="h-6 w-6" />
                </div>

                <p className="mt-4 text-xs font-bold tracking-wider text-[#0284C7] uppercase">
                    404 · Page Not Found
                </p>
                <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0C1A2E]">
                    We couldn&apos;t find that page
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    The application or page you&apos;re looking for may have
                    been removed or the URL might be incorrect.
                </p>

                <Link
                    href={dashboard.url()}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369A1]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Dashboard</span>
                </Link>
            </div>
        </div>
    );
}
