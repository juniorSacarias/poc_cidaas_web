export interface StoredSessionData {
    access_token?: string;
    refresh_token?: string;
    id_token?: string;
    expires_in: number;
    token_type: string;
    scope: string;
    profile?: any;
    expires_at_timestamp?: number;
}