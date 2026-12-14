import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type ToastState = {
    id: number;
    type: 'success' | 'error';
    text: string;
} | null;

export default function ToastContainer() {
    const { flash } = usePage().props;
    const [toast, setToast] = useState<ToastState>(null);

    useEffect(() => {
        if (flash?.message) {
            setToast({
                id: Date.now(),
                type: 'success',
                text: flash.message,
            });
            return;
        }

        if (flash?.error) {
            setToast({
                id: Date.now(),
                type: 'error',
                text: flash.error,
            });
        }
    }, [flash?.message, flash?.error]);

    useEffect(() => {
        if (!toast) {
            return;
        }

        const timer = window.setTimeout(() => {
            setToast(null);
        }, 5000);

        return () => window.clearTimeout(timer);
    }, [toast]);

    if (!toast) {
        return null;
    }

    return (
        <div
            className="fixed right-4 bottom-20 left-4 z-50 flex justify-end sm:right-6 sm:bottom-6 sm:left-auto"
            role="status"
            aria-live="polite"
        >
            <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-xl bg-[#0C1A2E] px-4 py-3 text-sm text-white shadow-xl sm:w-auto">
                <div className="flex items-center gap-2.5">
                    <span
                        className={
                            toast.type === 'error'
                                ? 'h-2 w-2 shrink-0 rounded-full bg-red-400'
                                : 'h-2 w-2 shrink-0 rounded-full bg-[#14B8A6]'
                        }
                    />
                    <span className="leading-snug font-medium">
                        {toast.text}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="shrink-0 text-xs font-semibold text-sky-400 transition hover:text-sky-300"
                >
                    Dismiss
                </button>
            </div>
        </div>
    );
}
