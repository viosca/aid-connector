export const AID_DEFAULT_ENDPOINT: string;

export const QUERIES: Record<string, string>;

export interface AidStoryCardInput {
    id?: string;
    shortId: string;
    contentType?: string;
    type?: string;
    title?: string;
    description?: string;
    isSpoiler?: boolean;
    isPinned?: boolean;
    showInStoryCards?: boolean;
    keys?: string;
    value?: string;
    useForCharacterCreation?: boolean;
    autoGenerate?: boolean;
    useBetaGenerator?: boolean;
    instructions?: string;
    storyInformation?: string;
    commandTemplate?: string;
    formattingMode?: string;
    temperature?: number;
    includeStorySummary?: boolean;
}

export interface AidStoryCardLike {
    id: string;
    contentType?: string;
    title?: string | null;
    type?: string | null;
    keys?: string | null;
    value?: string | null;
    description?: string | null;
    isPinned?: boolean | null;
    useForCharacterCreation?: boolean | null;
    updatedAt?: string | null;
}

export interface AidGraphQLTransport {
    request<T = unknown>(
        operationName: string,
        query: string,
        variables?: Record<string, unknown>,
        signal?: AbortSignal
    ): Promise<T>;
}

export interface AIDGraphQLClientOptions {
    endpoint?: string;
    token?: string | null;
    getAuthHeader?: () => string | Promise<string>;
    onUnauthorized?: () => Promise<string | null | void>;
    fetchImpl?: typeof fetch;
    transport?: AidGraphQLTransport;
    allowPublish?: boolean;
    userAgent?: string;
}

export interface AidMutationResponse<T = any> {
    code?: string | null;
    success: boolean;
    message?: string | null;
    stateRevision?: string | null;
    storyCard?: T;
    adventure?: T;
    scenario?: T;
}

export declare class AIDGraphQLClient implements AidGraphQLTransport {
    endpoint: string;
    token: string | null;
    allowPublish: boolean;
    constructor(options?: AIDGraphQLClientOptions);
    request<T = any>(
        operationName: string,
        query: string,
        variables?: Record<string, unknown>,
        signalOrRetry?: AbortSignal | boolean | { signal?: AbortSignal; isRetry?: boolean; force?: boolean }
    ): Promise<T>;
    getCurrentUser(signal?: AbortSignal): Promise<any>;
    getUserByUsername(username: string, signal?: AbortSignal): Promise<Record<string, unknown> | null>;
    searchContent(input: Record<string, unknown>, signal?: AbortSignal): Promise<any>;
    getAdventure(shortId: string, signal?: AbortSignal): Promise<any>;
    getStoryCards(shortId: string, signal?: AbortSignal): Promise<AidStoryCardLike[]>;
    createStoryCard(input: AidStoryCardInput, signal?: AbortSignal): Promise<AidMutationResponse<AidStoryCardLike>>;
    updateStoryCard(
        shortId: string,
        card: AidStoryCardLike,
        updates?: Partial<AidStoryCardInput>,
        signal?: AbortSignal
    ): Promise<AidMutationResponse<AidStoryCardLike>>;
    deleteStoryCard(
        shortId: string,
        cardId: string,
        contentType?: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    updateAdventurePlot(
        input: { shortId: string; memory?: string; authorsNote?: string; thirdPerson?: boolean },
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    updateAdventureDetails(
        input: {
            shortId: string;
            title?: string;
            description?: string;
            image?: string;
            tags?: string[];
            contentRating?: string;
            allowComments?: boolean;
        },
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    updateAdventureState(
        input: { shortId: string; state: Record<string, unknown> },
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    deleteAdventure(shortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    restoreAdventure(shortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    getScenario(shortId: string, viewPublished?: boolean, signal?: AbortSignal): Promise<any>;
    createScenario(input: Record<string, unknown>, signal?: AbortSignal): Promise<AidMutationResponse>;
    updateScenario(input: Record<string, unknown>, signal?: AbortSignal): Promise<AidMutationResponse>;
    updateScenarioScripts(
        shortId: string,
        scripts: { sharedLibrary?: string; onInput?: string; onModelContext?: string; onOutput?: string },
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    deleteScenario(shortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    restoreScenario(shortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    publishScenario(
        shortId: string,
        publication?: Record<string, unknown>,
        options?: { force?: boolean; signal?: AbortSignal }
    ): Promise<any>;
    scenarioVisibility(
        input: { shortId: string; visibility: string; unpublish?: boolean; asScript?: boolean },
        options?: AbortSignal | { force?: boolean; signal?: AbortSignal }
    ): Promise<AidMutationResponse>;
    aiModerateScenario(input: Record<string, unknown>, signal?: AbortSignal): Promise<any>;
    confirmAiModeration(input: Record<string, unknown>, signal?: AbortSignal): Promise<any>;
    playAdventure(scenarioShortId: string, options?: Record<string, unknown>): Promise<any>;
    setAdventureScriptEnabled(
        adventureShortId: string,
        scriptShortId: string,
        enabled?: boolean,
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    attachAdventureScript(adventureShortId: string, scriptShortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    detachAdventureScript(adventureShortId: string, scriptShortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    reorderAdventureScript(
        adventureShortId: string,
        scriptShortId: string,
        direction: number,
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    attachScenarioScript(scenarioShortId: string, scriptShortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    detachScenarioScript(scenarioShortId: string, scriptShortId: string, signal?: AbortSignal): Promise<AidMutationResponse>;
    setScenarioScriptEnabled(
        scenarioShortId: string,
        scriptShortId: string,
        enabled?: boolean,
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    reorderScenarioScript(
        scenarioShortId: string,
        scriptShortId: string,
        direction: number,
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    getScenarioScripts(scenarioShortId: string, signal?: AbortSignal): Promise<any[]>;
    getAdventureScripts(adventureShortId: string, signal?: AbortSignal): Promise<any[]>;
    actionRequest(input: Record<string, unknown>, signal?: AbortSignal): Promise<any>;
    cancelActionRequest(input: { adventureId: string; key: string }, signal?: AbortSignal): Promise<any>;
    checkActionRequest(input: Record<string, unknown>, signal?: AbortSignal): Promise<any>;
    saveSettings(
        settings: Record<string, unknown>,
        adventureShortId?: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { user?: { id?: string; settings?: Record<string, unknown> | null } | null }>;
    getImageLibrary(
        ownerId: string,
        options?: { first?: number; after?: string | null },
        signal?: AbortSignal
    ): Promise<{ items: any[]; endCursor?: string | null; hasNextPage?: boolean } | null>;
    getImageLibraryFacets(ownerId: string, signal?: AbortSignal): Promise<any>;
    updateImageLibraryImages(
        input: {
            ownerId: string;
            ids: string[];
            removed?: boolean;
            favorite?: boolean;
            addToCollection?: string;
            removeFromCollection?: string;
            title?: string;
        },
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { updatedCount?: number | null; continueAfter?: string | null }>;
    setImageLibraryFavorite(
        id: string,
        favorite: boolean,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { image?: { id: string; favorite: boolean } | null }>;
    setImageLibraryRemoved(
        id: string,
        ownerId: string,
        removed?: boolean,
        signal?: AbortSignal
    ): Promise<AidMutationResponse>;
    deleteImageLibraryCollection(
        ownerId: string,
        name: string,
        after?: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { updatedCount?: number | null; continueAfter?: string | null }>;
    getUploadAllowance(
        options?: { mimeType?: string; purpose?: "OPENAI_MODERATED_ASSET_IMAGE" | string; filename?: string },
        signal?: AbortSignal
    ): Promise<{
        dailyUploadCount: number;
        directUploadUrl?: string | null;
        fileId?: string | null;
        fileUploadCooldown?: boolean | null;
    } | null>;
    getImage(
        input: { adventureId?: string; actionId?: string; imageText?: string; key?: string },
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { action?: Record<string, any> | null }>;
    updateAdventureImage(
        shortId: string,
        image: string,
        generatedImageId?: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { adventure?: { id: string; shortId: string; image?: string | null } | null; rejectionCategories?: string[] | null }>;
    updateAdventureUpload(
        shortId: string,
        uploadId: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { adventure?: { id: string; shortId: string; image?: string | null } | null; rejectionCategories?: string[] | null }>;
    updateScenarioImage(
        shortId: string,
        image: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { scenario?: { id: string; shortId: string; image?: string | null } | null; rejectionCategories?: string[] | null }>;
    updateScenarioUpload(
        shortId: string,
        uploadId: string,
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { scenario?: { id: string; shortId: string; image?: string | null } | null; rejectionCategories?: string[] | null }>;
    attachImageLibraryImage(
        input: { id: string; contentType: string; shortId: string; framingUrl?: string },
        signal?: AbortSignal
    ): Promise<AidMutationResponse & { imageUrl?: string | null }>;
}

export declare function assertPublishAllowed(query: string, force?: boolean, variables?: Record<string, unknown>): void;
export declare function generateStoryCardId(): string;
export declare function stripAuthPrefix(token: string): string;
export declare function formatFirebaseHeader(token: string): string;
export declare function decodeBase64Url(str: string): string;
export declare function isJwtExpired(token: string, nowMs?: number): boolean;
