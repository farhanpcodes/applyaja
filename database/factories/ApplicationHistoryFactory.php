<?php

namespace Database\Factories;

use App\Enums\ApplicationStatus;
use App\Models\ApplicationHistory;
use App\Models\JobApplication;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ApplicationHistory>
 */
class ApplicationHistoryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'job_application_id' => JobApplication::factory(),
            'old_status' => null,
            'new_status' => ApplicationStatus::Applied,
            'changed_at' => now(),
        ];
    }
}
