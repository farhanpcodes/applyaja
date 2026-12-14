<?php

namespace Database\Seeders;

use App\Enums\ApplicationStatus;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $user = User::query()->firstOrCreate(
            ['email' => 'farhan@applyaja.test'],
            [
                'name' => 'Farhan Pratama',
                'password' => 'password',
                'email_verified_at' => now(),
            ],
        );

        if ($user->jobApplications()->exists()) {
            return;
        }

        $samples = [
            [
                'company_name' => 'Tokopedia',
                'position_title' => 'Frontend Engineer (React)',
                'location' => 'Jakarta (Hybrid)',
                'job_url' => 'https://careers.tokopedia.com/jobs/frontend-react',
                'status' => ApplicationStatus::Offering,
                'applied_at' => now()->subDays(12)->toDateString(),
                'interview_at' => null,
                'notes' => "Final panel went well.\nReviewing compensation breakdown and equity vesting schedule before replying by Friday.",
                'transitions' => [
                    [null, ApplicationStatus::Applied, 12],
                    [ApplicationStatus::Applied, ApplicationStatus::Screening, 9],
                    [ApplicationStatus::Screening, ApplicationStatus::Interview, 5],
                    [ApplicationStatus::Interview, ApplicationStatus::Offering, 0],
                ],
            ],
            [
                'company_name' => 'GoTo Financial',
                'position_title' => 'Junior Backend Engineer (Laravel)',
                'location' => 'Jakarta (Hybrid)',
                'job_url' => 'https://careers.gotocompany.com/jobs/backend-laravel-grad',
                'status' => ApplicationStatus::Interview,
                'applied_at' => now()->subDays(8)->toDateString(),
                'interview_at' => now()->addDays(2)->setTime(14, 0),
                'notes' => "• HR Screen: Discussed graduation project, Laravel 13 architecture, and salary expectation range.\n• Technical Round: Deep dive on DB::transaction boundaries, Eloquent N+1 prevention, and composite PostgreSQL indexes.\n• Questions to ask: Onboarding mentorship structure for fresh grads and engineering deployment cadence.",
                'transitions' => [
                    [null, ApplicationStatus::Applied, 8],
                    [ApplicationStatus::Applied, ApplicationStatus::Screening, 5],
                    [ApplicationStatus::Screening, ApplicationStatus::Interview, 1],
                ],
            ],
            [
                'company_name' => 'Midtrans',
                'position_title' => 'Platform Engineer (PHP / Go)',
                'location' => 'Jakarta (Remote)',
                'job_url' => 'https://careers.midtrans.com/platform-engineer',
                'status' => ApplicationStatus::Interview,
                'applied_at' => now()->subDays(7)->toDateString(),
                'interview_at' => now()->addDays(4)->setTime(10, 0),
                'notes' => 'System Design Intro — Prepare webhook idempotency & queue worker notes.',
                'transitions' => [
                    [null, ApplicationStatus::Applied, 7],
                    [ApplicationStatus::Applied, ApplicationStatus::Screening, 4],
                    [ApplicationStatus::Screening, ApplicationStatus::Interview, 2],
                ],
            ],
            [
                'company_name' => 'Xendit',
                'position_title' => 'Software Engineer Graduate',
                'location' => 'Jakarta (Hybrid)',
                'job_url' => 'https://www.xendit.co/en/careers/',
                'status' => ApplicationStatus::Screening,
                'applied_at' => now()->subDays(5)->toDateString(),
                'interview_at' => null,
                'notes' => 'Online coding assessment completed. Waiting for recruiter feedback.',
                'transitions' => [
                    [null, ApplicationStatus::Applied, 5],
                    [ApplicationStatus::Applied, ApplicationStatus::Screening, 3],
                ],
            ],
            [
                'company_name' => 'Traveloka',
                'position_title' => 'Associate Product Engineer',
                'location' => 'Tangerang (Hybrid)',
                'job_url' => 'https://www.traveloka.com/en-id/careers',
                'status' => ApplicationStatus::Applied,
                'applied_at' => now()->subDays(2)->toDateString(),
                'interview_at' => null,
                'notes' => 'Referred by campus alumni. Role focuses on full-stack web engineering.',
                'transitions' => [
                    [null, ApplicationStatus::Applied, 2],
                ],
            ],
            [
                'company_name' => 'Bibit.id',
                'position_title' => 'Fullstack Web Developer',
                'location' => 'Jakarta (Hybrid)',
                'job_url' => null,
                'status' => ApplicationStatus::Rejected,
                'applied_at' => now()->subDays(20)->toDateString(),
                'interview_at' => null,
                'notes' => 'Role filled internally. Good practice during the take-home assignment.',
                'transitions' => [
                    [null, ApplicationStatus::Applied, 20],
                    [ApplicationStatus::Applied, ApplicationStatus::Rejected, 14],
                ],
            ],
            [
                'company_name' => 'Mekari',
                'position_title' => 'Junior Software Engineer (SaaS)',
                'location' => 'Jakarta (Onsite)',
                'job_url' => null,
                'status' => ApplicationStatus::Withdrawn,
                'applied_at' => now()->subDays(25)->toDateString(),
                'interview_at' => null,
                'notes' => 'Withdrew to focus on top-choice backend roles.',
                'transitions' => [
                    [null, ApplicationStatus::Applied, 25],
                    [ApplicationStatus::Applied, ApplicationStatus::Withdrawn, 18],
                ],
            ],
        ];

        foreach ($samples as $sample) {
            $transitions = $sample['transitions'];
            unset($sample['transitions']);

            $application = JobApplication::query()->create([
                ...$sample,
                'user_id' => $user->id,
            ]);

            foreach ($transitions as [$old, $new, $daysAgo]) {
                ApplicationHistory::query()->create([
                    'job_application_id' => $application->id,
                    'old_status' => $old,
                    'new_status' => $new,
                    'changed_at' => now()->subDays($daysAgo),
                ]);
            }
        }
    }
}
