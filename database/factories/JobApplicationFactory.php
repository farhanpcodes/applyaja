<?php

namespace Database\Factories;

use App\Enums\ApplicationStatus;
use App\Models\JobApplication;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobApplication>
 */
class JobApplicationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'company_name' => fake()->company(),
            'position_title' => fake()->jobTitle(),
            'location' => fake()->randomElement(['Jakarta (Hybrid)', 'Remote', 'Bandung (Onsite)', 'Singapore (Hybrid)', null]),
            'job_url' => fake()->optional(0.75)->url(),
            'status' => ApplicationStatus::Applied,
            'applied_at' => fake()->dateTimeBetween('-30 days', 'now')->format('Y-m-d'),
            'interview_at' => null,
            'notes' => fake()->optional(0.6)->paragraphs(2, true),
        ];
    }

    public function status(ApplicationStatus $status): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => $status,
        ]);
    }

    public function interview(bool $upcoming = true): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => ApplicationStatus::Interview,
            'interview_at' => $upcoming
                ? now()->addDays(fake()->numberBetween(1, 7))->setTime(14, 0)
                : now()->subDays(fake()->numberBetween(1, 5)),
        ]);
    }

    public function offering(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => ApplicationStatus::Offering,
        ]);
    }

    public function closed(ApplicationStatus $status = ApplicationStatus::Rejected): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => $status,
        ]);
    }
}
