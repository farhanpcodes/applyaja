import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import Modal from '@/components/Modal';
import { STATUS_META } from '@/lib/applications';
import { destroy as destroyApplicationRoute } from '@/routes/applications';
import type { JobApplicationItem } from '@/types';

type DeleteApplicationModalProps = {
    open: boolean;
    onClose: () => void;
    application: JobApplicationItem | null;
};

export default function DeleteApplicationModal({
    open,
    onClose,
    application,
}: DeleteApplicationModalProps) {
    const [deleting, setDeleting] = useState(false);

    if (!application) {
        return null;
    }

    const handleDelete = (): void => {
        setDeleting(true);
        router.delete(destroyApplicationRoute.url(application.id), {
            onFinish: () => {
                setDeleting(false);
                onClose();
            },
        });
    };

    const historyCount = application.histories_count;

    return (
        <Modal
            open={open}
            onClose={onClose}
            maxWidth="sm"
            showCloseButton={false}
        >
            <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
                    <Trash2 className="h-5 w-5" />
                </div>

                <h3 className="mt-4 text-lg font-bold tracking-tight text-[#0C1A2E]">
                    Delete application?
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    This will permanently remove{' '}
                    <span className="font-semibold text-[#0C1A2E]">
                        {application.company_name} —{' '}
                        {application.position_title}
                    </span>{' '}
                    and its {historyCount} status history{' '}
                    {historyCount === 1 ? 'log' : 'logs'}. This action cannot be
                    undone.
                </p>

                <div className="mt-4 rounded-lg border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                    {application.company_name} ·{' '}
                    {STATUS_META[application.status].label} · {historyCount}{' '}
                    audit {historyCount === 1 ? 'entry' : 'entries'}
                </div>

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={deleting}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50 disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {deleting ? 'Deleting...' : 'Delete Application'}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
