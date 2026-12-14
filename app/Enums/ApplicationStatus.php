<?php

namespace App\Enums;

enum ApplicationStatus: string
{
    case Applied = 'applied';
    case Screening = 'screening';
    case Interview = 'interview';
    case Offering = 'offering';
    case Hired = 'hired';
    case Rejected = 'rejected';
    case Withdrawn = 'withdrawn';

    /**
     * @return list<self>
     */
    public static function activeStatuses(): array
    {
        return [
            self::Applied,
            self::Screening,
            self::Interview,
            self::Offering,
        ];
    }

    /**
     * @return list<string>
     */
    public static function activeValues(): array
    {
        return array_map(
            static fn (self $status): string => $status->value,
            self::activeStatuses(),
        );
    }

    /**
     * @return list<self>
     */
    public static function closedStatuses(): array
    {
        return [
            self::Hired,
            self::Rejected,
            self::Withdrawn,
        ];
    }

    /**
     * @return list<string>
     */
    public static function closedValues(): array
    {
        return array_map(
            static fn (self $status): string => $status->value,
            self::closedStatuses(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Applied => 'Applied',
            self::Screening => 'Screening',
            self::Interview => 'Interview',
            self::Offering => 'Offering',
            self::Hired => 'Hired',
            self::Rejected => 'Rejected',
            self::Withdrawn => 'Withdrawn',
        };
    }

    public function isActive(): bool
    {
        return in_array($this, self::activeStatuses(), true);
    }

    public function isClosed(): bool
    {
        return in_array($this, self::closedStatuses(), true);
    }
}
