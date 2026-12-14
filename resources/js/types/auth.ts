export type User = {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    avatar_url: string | null;
    initials: string;
    has_custom_avatar: boolean;
    has_google_avatar: boolean;
    has_password: boolean;
    has_google_connected: boolean;
    created_at: string | null;
};

export type Auth = {
    user: User | null;
};

export type Flash = {
    message: string | null;
    error: string | null;
    status: string | null;
};

export type WorkspaceShared = {
    applicationsCount: number;
};
