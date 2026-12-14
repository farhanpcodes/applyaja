import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import Modal from '@/components/Modal';
import {
    ALL_STATUSES,
    STATUS_META,
    getTodayDateInputValue,
    toDateTimeLocalValue,
} from '@/lib/applications';
import {
    store as storeApplicationRoute,
    update as updateApplicationRoute,
} from '@/routes/applications';
import type { ApplicationStatus, JobApplicationItem } from '@/types';

type ApplicationFormModalProps = {
    open: boolean;
    onClose: () => void;
    application?: JobApplicationItem | null;
};

type ApplicationFormData = {
    company_name: string;
    position_title: string;
    location: string;
    job_url: string;
    status: ApplicationStatus;
    applied_at: string;
    interview_at: string;
    notes: string;
};

export default function ApplicationFormModal({
    open,
    onClose,
    application = null,
}: ApplicationFormModalProps) {
    const isEditing = application !== null;

    const form = useForm<ApplicationFormData>({
        company_name: '',
        position_title: '',
        location: '',
        job_url: '',
        status: 'applied',
        applied_at: getTodayDateInputValue(),
        interview_at: '',
        notes: '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        if (application) {
            form.setData({
                company_name: application.company_name,
                position_title: application.position_title,
                location: application.location ?? '',
                job_url: application.job_url ?? '',
                status: application.status,
                applied_at: application.applied_at,
                interview_at: toDateTimeLocalValue(application.interview_at),
                notes: application.notes ?? '',
            });
        } else {
            form.setData({
                company_name: '',
                position_title: '',
                location: '',
                job_url: '',
                status: 'applied',
                applied_at: getTodayDateInputValue(),
                interview_at: '',
                notes: '',
            });
        }

        form.clearErrors();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, application?.id]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const payload = {
            ...form.data,
            location: form.data.location.trim() || null,
            job_url: form.data.job_url.trim() || null,
            interview_at: form.data.interview_at || null,
            notes: form.data.notes.trim() || null,
        };

        form.transform(() => payload);

        if (isEditing && application) {
            form.patch(updateApplicationRoute.url(application.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            form.post(storeApplicationRoute.url(), {
                preserveScroll: true,
                onSuccess: () => {
                    form.reset();
                    onClose();
                },
            });
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEditing ? 'Edit Application Details' : 'New Application'}
            subtitle={
                isEditing && application
                    ? `${application.company_name} · Status changes automatically append to audit history.`
                    : 'Track a new opportunity · Initial status history is logged automatically.'
            }
            maxWidth="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="app-company-name"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Company name <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="app-company-name"
                            type="text"
                            required
                            value={form.data.company_name}
                            onChange={(e) =>
                                form.setData('company_name', e.target.value)
                            }
                            placeholder="e.g. GoTo Financial"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {form.errors.company_name && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.company_name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="app-position-title"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Position title{' '}
                            <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="app-position-title"
                            type="text"
                            required
                            value={form.data.position_title}
                            onChange={(e) =>
                                form.setData('position_title', e.target.value)
                            }
                            placeholder="e.g. Junior Backend Engineer"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {form.errors.position_title && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.position_title}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="app-location"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Location (optional)
                        </label>
                        <input
                            id="app-location"
                            type="text"
                            value={form.data.location}
                            onChange={(e) =>
                                form.setData('location', e.target.value)
                            }
                            placeholder="e.g. Jakarta (Hybrid) or Remote"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {form.errors.location && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.location}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="app-job-url"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Job posting URL (optional)
                        </label>
                        <input
                            id="app-job-url"
                            type="url"
                            value={form.data.job_url}
                            onChange={(e) =>
                                form.setData('job_url', e.target.value)
                            }
                            placeholder="https://careers.company.com/job/123"
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {form.errors.job_url && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.job_url}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="app-status"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            {isEditing ? 'Current status' : 'Initial status'}
                        </label>
                        <select
                            id="app-status"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData(
                                    'status',
                                    e.target.value as ApplicationStatus,
                                )
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        >
                            {ALL_STATUSES.map((statusValue) => (
                                <option key={statusValue} value={statusValue}>
                                    {STATUS_META[statusValue].label}
                                </option>
                            ))}
                        </select>
                        {form.errors.status && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.status}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="app-applied-at"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Applied date <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="app-applied-at"
                            type="date"
                            required
                            value={form.data.applied_at}
                            onChange={(e) =>
                                form.setData('applied_at', e.target.value)
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {form.errors.applied_at && (
                            <p className="mt-1 text-xs text-red-600">
                                {form.errors.applied_at}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="app-interview-at"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        Interview schedule (optional)
                    </label>
                    <input
                        id="app-interview-at"
                        type="datetime-local"
                        value={form.data.interview_at}
                        onChange={(e) =>
                            form.setData('interview_at', e.target.value)
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.interview_at && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.interview_at}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        htmlFor="app-notes"
                        className="block text-xs font-semibold text-[#0C1A2E]"
                    >
                        {isEditing
                            ? 'Interview & personal notes'
                            : 'Notes (optional)'}
                    </label>
                    <textarea
                        id="app-notes"
                        rows={4}
                        value={form.data.notes}
                        onChange={(e) => form.setData('notes', e.target.value)}
                        placeholder="Referral notes, salary expectations, or interview preparation checklist..."
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] placeholder:text-slate-400 focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                    />
                    {form.errors.notes && (
                        <p className="mt-1 text-xs text-red-600">
                            {form.errors.notes}
                        </p>
                    )}
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369A1] active:bg-[#075985] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {form.processing
                            ? 'Saving...'
                            : isEditing
                              ? 'Save Changes'
                              : 'Save Application'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
