<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use Database\Factories\ApplicationHistoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $job_application_id
 * @property ApplicationStatus|null $old_status
 * @property ApplicationStatus $new_status
 * @property Carbon $changed_at
 */
#[Fillable([
    'job_application_id',
    'old_status',
    'new_status',
    'changed_at',
])]
class ApplicationHistory extends Model
{
    /** @use HasFactory<ApplicationHistoryFactory> */
    use HasFactory;

    protected $table = 'application_history';

    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'old_status' => ApplicationStatus::class,
            'new_status' => ApplicationStatus::class,
            'changed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<JobApplication, $this>
     */
    public function jobApplication(): BelongsTo
    {
        return $this->belongsTo(JobApplication::class, 'job_application_id');
    }
}
