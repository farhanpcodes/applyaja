import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    KeyRound,
    ShieldAlert,
    Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Modal from '@/components/Modal';
import UserAvatar from '@/components/UserAvatar';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { formatShortDate } from '@/lib/applications';
import { cn } from '@/lib/utils';
import { redirect as googleRedirectRoute } from '@/routes/auth/google';
import { update as passwordUpdateRoute } from '@/routes/password';
import {
    destroy as profileDestroyRoute,
    update as profileUpdateRoute,
} from '@/routes/profile';
import { destroy as avatarDestroyRoute } from '@/routes/profile/avatar';
import type { ProfileStats } from '@/types';

type ProfileEditProps = {
    stats: ProfileStats;
    googleEnabled: boolean;
};

export default function ProfileEdit({
    stats,
    googleEnabled,
}: ProfileEditProps) {
    const { auth } = usePage().props;
    const user = auth.user;

    const [activeTab, setActiveTab] = useState<'info' | 'connected'>('info');
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [resettingAvatar, setResettingAvatar] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const profileForm = useForm<{
        name: string;
        email: string;
        avatar: File | null;
    }>({
        name: user?.name ?? '',
        email: user?.email ?? '',
        avatar: null,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const deleteForm = useForm({
        confirmation: '',
    });

    if (!user) {
        return null;
    }

    const openEditModal = (): void => {
        profileForm.setData({
            name: user.name,
            email: user.email,
            avatar: null,
        });
        profileForm.clearErrors();
        setAvatarPreview(null);
        setEditModalOpen(true);
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
        const file = event.target.files?.[0] ?? null;
        profileForm.setData('avatar', file);

        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
        } else {
            setAvatarPreview(null);
        }
    };

    const handleProfileSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        profileForm.post(profileUpdateRoute.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditModalOpen(false);
                setAvatarPreview(null);
                profileForm.setData('avatar', null);
            },
        });
    };

    const handleResetAvatar = (): void => {
        setResettingAvatar(true);
        router.delete(avatarDestroyRoute.url(), {
            preserveScroll: true,
            onFinish: () => {
                setResettingAvatar(false);
                setAvatarPreview(null);
                profileForm.setData('avatar', null);
            },
        });
    };

    const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        passwordForm.put(passwordUpdateRoute.url(), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handleDeleteAccount = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        deleteForm.delete(profileDestroyRoute.url(), {
            preserveScroll: true,
            onFinish: () => deleteForm.reset(),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Profile & Settings" />

            <div className="mx-auto max-w-2xl space-y-6">
                {/* Centered Profile Header */}
                <section className="flex flex-col items-center pt-2 text-center">
                    <UserAvatar
                        avatarUrl={user.avatar_url}
                        initials={user.initials}
                        name={user.name}
                        size="xl"
                    />

                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0C1A2E]">
                        {user.name}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">{user.email}</p>

                    <p className="mt-2 text-xs text-slate-600">
                        <span className="font-bold text-[#0C1A2E] tabular-nums">
                            {stats.total_applications}
                        </span>{' '}
                        applications ·{' '}
                        <span className="font-bold text-[#0C1A2E] tabular-nums">
                            {stats.interviews}
                        </span>{' '}
                        interviews ·{' '}
                        <span className="font-bold text-[#0C1A2E] tabular-nums">
                            {stats.offerings}
                        </span>{' '}
                        offers
                    </p>

                    <button
                        type="button"
                        onClick={openEditModal}
                        className="mt-4 rounded-full border border-slate-200 bg-slate-100/80 px-5 py-2 text-xs font-semibold text-[#0C1A2E] transition hover:bg-slate-200/70"
                    >
                        Edit profile
                    </button>
                </section>

                {/* Tabs */}
                <div className="flex justify-center border-b border-slate-200">
                    <div className="flex gap-8">
                        <button
                            type="button"
                            onClick={() => setActiveTab('info')}
                            className={cn(
                                'border-b-2 pb-3 text-sm font-semibold transition',
                                activeTab === 'info'
                                    ? 'border-[#0C1A2E] text-[#0C1A2E]'
                                    : 'border-transparent text-slate-500 hover:text-[#0C1A2E]',
                            )}
                        >
                            Profile Info
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('connected')}
                            className={cn(
                                'border-b-2 pb-3 text-sm font-semibold transition',
                                activeTab === 'connected'
                                    ? 'border-[#0C1A2E] text-[#0C1A2E]'
                                    : 'border-transparent text-slate-500 hover:text-[#0C1A2E]',
                            )}
                        >
                            Connected Accounts
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                {activeTab === 'info' ? (
                    <div className="space-y-5">
                        {/* Account Details Card */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                    Account Details
                                </h2>
                                <button
                                    type="button"
                                    onClick={openEditModal}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] transition hover:text-[#0369A1]"
                                >
                                    <span>Edit profile</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Full name
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#0C1A2E]">
                                        {user.name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Email address
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#0C1A2E]">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Password & Security Card */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            <div className="flex items-center gap-2.5">
                                <KeyRound className="h-4 w-4 text-slate-500" />
                                <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                    {user.has_password
                                        ? 'Change Password'
                                        : 'Set Local Password'}
                                </h2>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                {user.has_password
                                    ? 'Use a strong password to protect your personal career workspace.'
                                    : 'You currently sign in with Google SSO. Optionally set a local password for email sign-in.'}
                            </p>

                            <form
                                onSubmit={handlePasswordSubmit}
                                className="mt-4 space-y-3.5"
                            >
                                {user.has_password && (
                                    <div>
                                        <label
                                            htmlFor="current_password"
                                            className="block text-xs font-semibold text-[#0C1A2E]"
                                        >
                                            Current password
                                        </label>
                                        <input
                                            id="current_password"
                                            type="password"
                                            autoComplete="current-password"
                                            required
                                            value={
                                                passwordForm.data
                                                    .current_password
                                            }
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'current_password',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                                        />
                                        {passwordForm.errors
                                            .current_password && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {
                                                    passwordForm.errors
                                                        .current_password
                                                }
                                            </p>
                                        )}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="new_password"
                                            className="block text-xs font-semibold text-[#0C1A2E]"
                                        >
                                            New password
                                        </label>
                                        <input
                                            id="new_password"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                            value={passwordForm.data.password}
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'password',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                                        />
                                        {passwordForm.errors.password && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {passwordForm.errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="confirm_new_password"
                                            className="block text-xs font-semibold text-[#0C1A2E]"
                                        >
                                            Confirm password
                                        </label>
                                        <input
                                            id="confirm_new_password"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                            value={
                                                passwordForm.data
                                                    .password_confirmation
                                            }
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end pt-1">
                                    <button
                                        type="submit"
                                        disabled={passwordForm.processing}
                                        className="rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0369A1] disabled:opacity-60"
                                    >
                                        {passwordForm.processing
                                            ? 'Updating...'
                                            : 'Update Password'}
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* Danger Zone */}
                        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/40 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <h2 className="text-[15px] font-semibold text-red-700">
                                    Danger Zone — Delete Account
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-600">
                                    Permanently erase all applications, notes,
                                    and audit logs.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    deleteForm.reset();
                                    deleteForm.clearErrors();
                                    setDeleteModalOpen(true);
                                }}
                                className="shrink-0 rounded-lg bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-red-700"
                            >
                                Delete Account
                            </button>
                        </section>
                    </div>
                ) : (
                    <div className="space-y-5">
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                            <div className="border-b border-slate-100 pb-4">
                                <h2 className="text-[15px] font-semibold text-[#0C1A2E]">
                                    Connected Accounts
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Manage third-party sign-in providers linked
                                    to your ApplyAja! workspace.
                                </p>
                            </div>

                            <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3.5">
                                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-[#F0F9FF] text-base font-extrabold text-[#0284C7]">
                                        G
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[#0C1A2E]">
                                            Google OAuth (Socialite)
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {user.has_google_connected
                                                ? `Connected as ${user.email} · One-tap sign in`
                                                : 'Link your Google account for one-tap sign in'}
                                        </p>
                                    </div>
                                </div>

                                {user.has_google_connected ? (
                                    <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 sm:self-auto">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        <span>Connected</span>
                                    </span>
                                ) : googleEnabled ? (
                                    <a
                                        href={googleRedirectRoute.url()}
                                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                                    >
                                        Connect Google
                                    </a>
                                ) : (
                                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">
                                        Not configured
                                    </span>
                                )}
                            </div>

                            {user.has_google_connected && (
                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                                    <span className="text-slate-500">
                                        Linked since{' '}
                                        {formatShortDate(user.created_at)} ·
                                        Laravel Socialite
                                    </span>
                                    <span className="font-semibold text-[#0284C7]">
                                        {user.has_password
                                            ? 'Linked login'
                                            : 'Primary login'}
                                    </span>
                                </div>
                            )}
                        </section>

                        <section className="rounded-2xl border border-sky-200 bg-[#F0F9FF] p-5">
                            <h3 className="text-sm font-semibold text-[#0284C7]">
                                {user.has_google_connected
                                    ? 'Single Sign-On Active'
                                    : 'Optional One-Tap Sign-In'}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                {user.has_google_connected
                                    ? 'You sign in securely with Google OAuth via Laravel Socialite. Your email address stays synced with your connected Google account.'
                                    : 'Connecting Google lets you sign in with one click and automatically syncs your Google profile photo as a fallback avatar.'}
                            </p>
                        </section>
                    </div>
                )}
            </div>

            {/* Edit Profile Modal (14c) */}
            <Modal
                open={editModalOpen}
                onClose={() => setEditModalOpen(false)}
                title="Edit Profile"
                subtitle="Update your display name and profile photo."
                maxWidth="md"
            >
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                    {/* Profile Photo Box */}
                    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <UserAvatar
                            avatarUrl={avatarPreview ?? user.avatar_url}
                            initials={user.initials}
                            name={user.name}
                            size="lg"
                        />

                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#0C1A2E]">
                                Profile photo
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {user.has_google_avatar
                                    ? 'Overrides your Google photo · JPG, PNG, or WebP up to 2MB.'
                                    : 'JPG, PNG, or WebP up to 2MB.'}
                            </p>

                            <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    <span>Upload photo</span>
                                </button>

                                {user.has_custom_avatar && (
                                    <button
                                        type="button"
                                        disabled={resettingAvatar}
                                        onClick={handleResetAvatar}
                                        className="rounded-lg border border-sky-200 bg-[#F0F9FF] px-3 py-1.5 text-xs font-semibold text-[#0284C7] transition hover:bg-sky-100/70 disabled:opacity-60"
                                    >
                                        {resettingAvatar
                                            ? 'Resetting...'
                                            : user.has_google_avatar
                                              ? 'Use Google photo'
                                              : 'Remove photo'}
                                    </button>
                                )}
                            </div>

                            {profileForm.errors.avatar && (
                                <p className="mt-1.5 text-xs text-red-600">
                                    {profileForm.errors.avatar}
                                </p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="profile-name"
                            className="block text-xs font-semibold text-[#0C1A2E]"
                        >
                            Full name <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="profile-name"
                            type="text"
                            required
                            value={profileForm.data.name}
                            onChange={(e) =>
                                profileForm.setData('name', e.target.value)
                            }
                            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 focus:outline-none"
                        />
                        {profileForm.errors.name && (
                            <p className="mt-1 text-xs text-red-600">
                                {profileForm.errors.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="profile-email"
                                className="block text-xs font-semibold text-[#0C1A2E]"
                            >
                                Email address
                            </label>
                            {user.has_google_connected && (
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                    Managed by Google
                                </span>
                            )}
                        </div>

                        <input
                            id="profile-email"
                            type="email"
                            disabled={user.has_google_connected}
                            value={profileForm.data.email}
                            onChange={(e) =>
                                profileForm.setData('email', e.target.value)
                            }
                            className={cn(
                                'mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none',
                                user.has_google_connected
                                    ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-500'
                                    : 'border-slate-200 bg-white text-[#0C1A2E] focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15',
                            )}
                        />
                        {user.has_google_connected && (
                            <p className="mt-1 text-xs text-slate-500">
                                Email is synced with your connected Google OAuth
                                account and cannot be edited here.
                            </p>
                        )}
                        {profileForm.errors.email && (
                            <p className="mt-1 text-xs text-red-600">
                                {profileForm.errors.email}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={() => setEditModalOpen(false)}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={profileForm.processing}
                            className="rounded-lg bg-[#0284C7] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0369A1] disabled:opacity-60"
                        >
                            {profileForm.processing
                                ? 'Saving...'
                                : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Account Confirmation Modal (Uniform typed DELETE) */}
            <Modal
                open={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                maxWidth="sm"
                showCloseButton={false}
            >
                <form onSubmit={handleDeleteAccount}>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
                        <ShieldAlert className="h-5 w-5" />
                    </div>

                    <h3 className="mt-4 text-lg font-bold tracking-tight text-[#0C1A2E]">
                        Permanently delete account?
                    </h3>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        This permanently erases your account, all{' '}
                        <span className="font-semibold text-[#0C1A2E]">
                            {stats.total_applications} applications
                        </span>
                        , interview notes, and immutable audit history. This
                        cannot be undone.
                    </p>

                    <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                        <span>
                            Type <span className="font-bold">DELETE</span> below
                            to confirm.
                        </span>
                    </div>

                    <div className="mt-3">
                        <input
                            type="text"
                            required
                            value={deleteForm.data.confirmation}
                            onChange={(e) =>
                                deleteForm.setData(
                                    'confirmation',
                                    e.target.value,
                                )
                            }
                            placeholder="DELETE"
                            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold tracking-wider text-[#0C1A2E] placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15 focus:outline-none"
                        />
                        {deleteForm.errors.confirmation && (
                            <p className="mt-1 text-xs text-red-600">
                                {deleteForm.errors.confirmation}
                            </p>
                        )}
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setDeleteModalOpen(false)}
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1A2E] transition hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={
                                deleteForm.processing ||
                                deleteForm.data.confirmation !== 'DELETE'
                            }
                            className="rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {deleteForm.processing
                                ? 'Deleting...'
                                : 'Delete Account'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
