import type { AIDGraphQLClient, AIDGraphQLClientOptions } from "./sdk";

export * from "./sdk";

export declare class AIDClient extends AIDGraphQLClient {
    constructor(options?: AIDGraphQLClientOptions);
}

export declare const config: {
    graphqlEndpoint: string;
    firebase: {
        apiKey: string;
        authDomain: string;
        projectId: string;
        signInUrl: string;
        tokenUrl: string;
    };
    accessToken: string;
    email: string;
    password: string;
    defaultScenarioId: string;
    defaultAdventureId: string;
    loadEnvFromPaths?: (paths: string[]) => void;
};

export declare const auth: {
    getAuthHeader(): Promise<string>;
    signInWithEmailPassword(email: string, password: string): Promise<any>;
    setAccessToken(token: string): void;
    isJwtExpired(token: string, nowMs?: number): boolean;
    formatFirebaseHeader(token: string): string;
};
