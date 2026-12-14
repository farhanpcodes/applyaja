import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ShieldOff } from 'lucide-react';
import ApplyAjaLogo from '@/components/ApplyAjaLogo';
import { dashboard } from '@/routes';

export default function Forbidden() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
            <Head title="403 Forbidden" />

            <ApplyAjaLogo className="mb-8 h-8 w-auto" />

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
                    <ShieldOff className="h-6 w-6" />
                </div>

                <p className="mt-4 text-xs font-bold tracking-wider text-red-600 uppercase">
                    403 · Access Restricted
                </p>
                <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#0C1A2E]">
                    This record is private
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    You do not have permission to view or modify this resource.
                    Personal applications and interview notes are strictly
                    isolated per account.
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
