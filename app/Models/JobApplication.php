<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use Database\Factories\JobApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $company_name
 * @property string $position_title
 * @property string|null $location
 * @property string|null $job_url
 * @property ApplicationStatus $status
 * @property Carbon $applied_at
 * @property Carbon|null $interview_at
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read int|null $histories_count
 */
#[Fillable([
    'user_id',
    'company_name',
    'position_title',
    'location',
    'job_url',
    'status',
    'applied_at',
    'interview_at',
    'notes',
])]
class JobApplication extends Model
{
    /** @use HasFactory<JobApplicationFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ApplicationStatus::class,
            'applied_at' => 'date',
            'interview_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<ApplicationHistory, $this>
     */
    public function histories(): HasMany
    {
        return $this->hasMany(ApplicationHistory::class, 'job_application_id')
            ->orderByDesc('changed_at')
            ->orderByDesc('id');
    }
}
