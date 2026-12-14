<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Models\User;
use App\Repositories\Contracts\JobApplicationRepositoryInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProfileService
{
    public function __construct(
        private readonly JobApplicationRepositoryInterface $applicationRepository,
    ) {}

    /**
     * @return array{
     *     total_applications: int,
     *     interviews: int,
     *     offerings: int
     * }
     */
    public function getProfileStats(User $user): array
    {
        $counts = $this->applicationRepository->getStatusCountsForUser($user);

        return [
            'total_applications' => $counts['total'],
            'interviews' => $counts['breakdown'][ApplicationStatus::Interview->value] ?? 0,
            'offerings' => $counts['breakdown'][ApplicationStatus::Offering->value] ?? 0,
        ];
    }

    /**
     * Update profile information and optional uploaded avatar.
     *
     * @param  array{name: string, email?: string|null}  $data
     */
    public function updateProfile(User $user, array $data, ?UploadedFile $avatar = null): User
    {
        $emailChanged = false;

        $user->name = $data['name'];

        if (! $user->hasGoogleConnected() && isset($data['email'])) {
            $normalizedEmail = mb_strtolower(trim($data['email']));

            if ($normalizedEmail !== mb_strtolower($user->email)) {
                $user->email = $normalizedEmail;
                $user->email_verified_at = null;
                $emailChanged = true;
            }
        }

        if ($avatar !== null) {
            $oldAvatarPath = $user->avatar_path;
            $storedPath = $avatar->store('avatars/'.$user->id, 'public');

            if (is_string($storedPath)) {
                $user->avatar_path = $storedPath;

                if (is_string($oldAvatarPath) && $oldAvatarPath !== '' && $oldAvatarPath !== $storedPath) {
                    Storage::disk('public')->delete($oldAvatarPath);
                }
            }
        }

        $user->save();

        if ($emailChanged) {
            $user->sendEmailVerificationNotification();
        }

        return $user->refresh();
    }

    /**
     * Remove custom uploaded avatar so priority fallback reverts to Google photo or initials.
     */
    public function resetAvatar(User $user): User
    {
        if (is_string($user->avatar_path) && $user->avatar_path !== '') {
            Storage::disk('public')->delete($user->avatar_path);
            $user->avatar_path = null;
            $user->save();
        }

        return $user->refresh();
    }

    public function updatePassword(User $user, string $newPassword): void
    {
        $user->update([
            'password' => $newPassword,
        ]);
    }

    public function deleteAccount(User $user): void
    {
        $avatarPath = $user->avatar_path;

        DB::transaction(function () use ($user): void {
            $user->delete();
        });

        if (is_string($avatarPath) && $avatarPath !== '') {
            Storage::disk('public')->delete($avatarPath);
        }
    }
}
