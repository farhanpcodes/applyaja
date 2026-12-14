export type ApplicationStatus =
    | 'applied'
    | 'screening'
    | 'interview'
    | 'offering'
    | 'hired'
    | 'rejected'
    | 'withdrawn';

export type JobApplicationItem = {
    id: number;
    company_name: string;
    position_title: string;
    location: string | null;
    job_url: string | null;
    status: ApplicationStatus;
    applied_at: string;
    interview_at: string | null;
    notes: string | null;
    histories_count: number;
    updated_at: string | null;
};

export type ApplicationHistoryItem = {
    id: number;
    old_status: ApplicationStatus | null;
    new_status: ApplicationStatus;
    changed_at: string;
};

export type JobApplicationDetail = JobApplicationItem & {
    created_at: string | null;
    histories: ApplicationHistoryItem[];
};

export type StatusBreakdown = Record<ApplicationStatus, number>;

export type StatusCounts = {
    total: number;
    active: number;
    closed: number;
    breakdown: StatusBreakdown;
};

export type DashboardKpis = {
    active_apps: number;
    added_this_week: number;
    interviews: number;
    interviews_scheduled_soon: number;
    offerings: number;
    response_rate: number | null;
    total: number;
    closed: number;
};

export type RecentTransition = {
    id: number;
    job_application_id: number;
    company_name: string;
    position_title: string;
    old_status: ApplicationStatus | null;
    new_status: ApplicationStatus;
    changed_at: string;
};

export type ActiveInterview = {
    id: number;
    company_name: string;
    position_title: string;
    location: string | null;
    interview_at: string | null;
    notes: string | null;
};

export type ApplicationFilters = {
    scope: 'active' | 'closed' | 'all';
    status: ApplicationStatus | null;
    search: string;
    sort: 'updated_desc' | 'applied_desc' | 'applied_asc';
    per_page: number;
};

export type PaginatedApplications = {
    data: JobApplicationItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type ProfileStats = {
    total_applications: number;
    interviews: number;
    offerings: number;
};
