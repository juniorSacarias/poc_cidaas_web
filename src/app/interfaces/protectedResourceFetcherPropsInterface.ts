export interface ProtectedResourceFetcherProps {
    accessToken: string | null;
    resourceUrl: string;
    onUnauthorized: () => void;
};