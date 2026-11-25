export interface BrowserAidStorageCache {
    get(key: string): string | null;
    set(key: string, value: string): void;
}

export interface BrowserAidAuthOptions {
    endpoint?: string;
    storageCache?: BrowserAidStorageCache;
    targetWindow?: unknown;
    onTokenChange?: (token: string) => void;
}

export declare class BrowserAidAuth {
    activeToken: string | null;
    apiEndpoint: string;
    constructor(options?: BrowserAidAuthOptions);
    setToken(token: string): string | null;
    getTokenFromStorage(): string | null;
    getTokenFromIndexedDb(): Promise<string | null>;
    retrieveToken(): Promise<string | null>;
    getAuthHeader(): Promise<string>;
    installFetchObserver(win?: unknown): () => void;
}
