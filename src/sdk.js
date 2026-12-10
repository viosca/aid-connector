/**
 * Universal AI Dungeon GraphQL SDK (Browser & Node compatible, zero Node-only dependencies).
 */

const QUERIES = require("./queries");
const { stripAuthPrefix, formatFirebaseHeader, decodeBase64Url, isJwtExpired } = require("./jwt");

const AID_DEFAULT_ENDPOINT = "https://api.aidungeon.com/graphql";

function assertPublishAllowed(query, force = false, variables = {}) {
    if (typeof query !== "string" || force) {
        return;
    }
    if (query.includes("publishScenario")) {
        throw new Error(
            "[AIDGraphQLClient] SAFETY GUARD: Execution of 'publishScenario' was blocked. " +
            "Automated development and testing must use unpublished drafts (viewPublished: false) " +
            "to avoid consuming Latitude AI moderation quotas and altering public catalog listings. " +
            "To publish intentionally, pass { force: true }."
        );
    }
    if (query.includes("scenarioVisibility") && variables?.visibility === "public") {
        throw new Error(
            "[AIDGraphQLClient] SAFETY GUARD: Public 'scenarioVisibility' transition was blocked. " +
            "To transition a scenario to public visibility, pass { force: true }."
        );
    }
}

function generateStoryCardId() {
    return String(Math.floor(100000000 + Math.random() * 900000000));
}

function unwrapMutationResult(opName, payload) {
    if (!payload || payload.success === false) {
        const msg = payload?.message || `Mutation ${opName} failed`;
        const code = payload?.code ? ` [${payload.code}]` : "";
        throw new Error(`AI Dungeon Mutation Error in ${opName}${code}: ${msg}`);
    }
    return payload;
}

class AIDGraphQLClient {
    /**
     * @param {Object} [options]
     * @param {string} [options.endpoint]
     * @param {string} [options.token]
     * @param {Function} [options.getAuthHeader]
     * @param {Function} [options.onUnauthorized]
     * @param {Function} [options.fetchImpl]
     * @param {Object} [options.transport]
     * @param {boolean} [options.allowPublish]
     * @param {string} [options.userAgent]
     */
    constructor(options = {}) {
        this.endpoint = options.endpoint || AID_DEFAULT_ENDPOINT;
        this.token = options.token || null;
        this.getAuthHeader = options.getAuthHeader || null;
        this.onUnauthorized = options.onUnauthorized || null;
        this.fetchImpl = options.fetchImpl || (typeof globalThis.fetch === "function" ? globalThis.fetch.bind(globalThis) : null);
        this.transport = options.transport || null;
        this.allowPublish = Boolean(options.allowPublish);
        this.userAgent = options.userAgent || "aid-connector-sdk/0.2.2";
    }

    async request(operationName, query, variables = {}, signalOrRetry = undefined) {
        if (!operationName) {
            throw new Error("AIDGraphQLClient.request requires an operationName.");
        }

        let signal;
        let isRetry = false;
        let optForce = false;
        if (typeof signalOrRetry === "boolean") {
            isRetry = signalOrRetry;
        } else if (signalOrRetry && typeof signalOrRetry === "object") {
            if ("aborted" in signalOrRetry) {
                signal = signalOrRetry;
            } else {
                signal = signalOrRetry.signal;
                isRetry = Boolean(signalOrRetry.isRetry);
                optForce = Boolean(signalOrRetry.force);
            }
        }

        assertPublishAllowed(
            query,
            this.allowPublish || optForce || Boolean(variables && variables.force),
            variables
        );

        if (this.transport) {
            return this.transport.request(operationName, query, variables, signal);
        }

        if (!this.fetchImpl) {
            throw new Error("No fetch implementation available for AIDGraphQLClient.");
        }

        let authHeader = "";
        if (this.token) {
            authHeader = formatFirebaseHeader(this.token);
        } else if (typeof this.getAuthHeader === "function") {
            authHeader = formatFirebaseHeader(await this.getAuthHeader());
        }

        const headers = {
            "Content-Type": "application/json",
            "x-gql-operation-name": operationName
        };

        if (this.userAgent) {
            headers["User-Agent"] = this.userAgent;
        }

        if (authHeader) {
            headers["Authorization"] = authHeader;
        }

        const response = await this.fetchImpl(this.endpoint, {
            method: "POST",
            headers,
            body: JSON.stringify({ operationName, query, variables }),
            signal
        });

        if (!response.ok) {
            const errorText = await response.text().catch(() => "");
            throw new Error(`HTTP ${response.status} ${response.statusText} from ${this.endpoint}: ${errorText}`);
        }

        const result = await response.json();

        if (result.errors && result.errors.length > 0) {
            const isAuthError = result.errors.some(
                (e) =>
                    e.extensions?.code === "UNAUTHENTICATED" ||
                    (e.message && e.message.includes("Not authorized"))
            );

            if (isAuthError && !isRetry && typeof this.onUnauthorized === "function") {
                try {
                    const refreshed = await this.onUnauthorized();
                    if (refreshed) {
                        this.token = refreshed;
                    }
                    return await this.request(operationName, query, variables, { signal, isRetry: true });
                } catch (_) {
                    // Fall through to throw original error
                }
            }

            const errorMessages = result.errors
                .map((e) => {
                    const code = e.extensions?.code || "GRAPHQL_ERROR";
                    return `[${code}] ${e.message}`;
                })
                .join("; ");
            const err = new Error(`AI Dungeon GraphQL Error in ${operationName}: ${errorMessages}`);
            err.errors = result.errors;
            throw err;
        }

        return result.data;
    }

    async getCurrentUser(signal) {
        const data = await this.request("UserContextGetUser", QUERIES.USER_QUERY, {}, signal);
        return data.user;
    }

    async getUserByUsername(username, signal) {
        try {
            const data = await this.request("GetPublicUser", QUERIES.PUBLIC_USER_QUERY, { username }, signal);
            return data?.user || null;
        } catch (err) {
            const msg = err && err.message ? err.message : String(err);
            if (/User not found|BAD_USER_INPUT/i.test(msg)) {
                return null;
            }
            throw err;
        }
    }

    async searchContent(input, signal) {
        const data = await this.request("SearchMyContent", QUERIES.SEARCH_CONTENT_QUERY, { input }, signal);
        return data.search;
    }

    async getAdventure(shortId, signal) {
        const data = await this.request("GetGameplayAdventure", QUERIES.GET_ADVENTURE_QUERY, { shortId }, signal);
        return data.adventure;
    }

    async getStoryCards(shortId, signal) {
        const data = await this.request("GetStoryCards", QUERIES.GET_STORY_CARDS_QUERY, { shortId }, signal);
        return data.adventure?.storyCards || [];
    }

    async createStoryCard(input, signal) {
        const fullInput = {
            id: String(input.id || generateStoryCardId()),
            shortId: input.shortId,
            contentType: input.contentType || "adventure",
            type: input.type || "Custom",
            title: input.title ?? "Untitled",
            description: input.description ?? "",
            isSpoiler: Boolean(input.isSpoiler ?? false),
            isPinned: Boolean(input.isPinned ?? false),
            showInStoryCards: input.showInStoryCards !== undefined ? Boolean(input.showInStoryCards) : true,
            keys: input.keys ?? "",
            value: input.value ?? "",
            useForCharacterCreation: Boolean(input.useForCharacterCreation ?? false),
            autoGenerate: Boolean(input.autoGenerate ?? false),
            useBetaGenerator: Boolean(input.useBetaGenerator ?? false),
            instructions: input.instructions ?? "",
            storyInformation: input.storyInformation ?? "",
            commandTemplate: input.commandTemplate ?? "",
            formattingMode: input.formattingMode ?? "standard",
            temperature: typeof input.temperature === "number" ? input.temperature : 1.0,
            includeStorySummary: Boolean(input.includeStorySummary ?? false)
        };
        const data = await this.request("CreateStoryCard", QUERIES.CREATE_STORY_CARD_MUTATION, { input: fullInput }, signal);
        return unwrapMutationResult("CreateStoryCard", data.createStoryCard);
    }

    async updateStoryCard(shortId, card, updates = {}, signal) {
        const input = {
            shortId,
            contentType: updates.contentType || card.contentType || "adventure",
            id: String(card.id),
            title: updates.title !== undefined ? updates.title : (card.title ?? ""),
            type: updates.type !== undefined ? updates.type : (card.type || "Custom"),
            keys: updates.keys !== undefined ? updates.keys : (card.keys || ""),
            description: updates.description !== undefined ? updates.description : (card.description || ""),
            value: updates.value !== undefined ? updates.value : (card.value ?? ""),
            useForCharacterCreation:
                updates.useForCharacterCreation !== undefined
                    ? Boolean(updates.useForCharacterCreation)
                    : Boolean(card.useForCharacterCreation),
            isPinned: updates.isPinned !== undefined ? Boolean(updates.isPinned) : Boolean(card.isPinned)
        };
        const data = await this.request("UpdateStoryCard", QUERIES.UPDATE_STORY_CARD_MUTATION, { input }, signal);
        return unwrapMutationResult("UpdateStoryCard", data.updateStoryCard);
    }

    async deleteStoryCard(shortId, cardId, contentType = "adventure", signal) {
        const input = {
            shortId,
            contentType,
            id: String(cardId)
        };
        const data = await this.request("DeleteStoryCard", QUERIES.DELETE_STORY_CARD_MUTATION, { input }, signal);
        return unwrapMutationResult("DeleteStoryCard", data.deleteStoryCard);
    }

    async updateAdventurePlot(input, signal) {
        const data = await this.request("UpdateAdventurePlot", QUERIES.UPDATE_ADVENTURE_PLOT_MUTATION, { input }, signal);
        return unwrapMutationResult("UpdateAdventurePlot", data.updateAdventurePlot);
    }

    async updateAdventureDetails(input, signal) {
        const data = await this.request("UpdateAdventureDetails", QUERIES.UPDATE_ADVENTURE_DETAILS_MUTATION, { input }, signal);
        return unwrapMutationResult("UpdateAdventureDetails", data.updateAdventureDetails);
    }

    async updateAdventureState(input, signal) {
        const data = await this.request("UpdateAdventureState", QUERIES.UPDATE_ADVENTURE_STATE_MUTATION, { input }, signal);
        return unwrapMutationResult("UpdateAdventureState", data.updateAdventureState);
    }

    async deleteAdventure(shortId, signal) {
        const data = await this.request("DeleteAdventure", QUERIES.DELETE_ADVENTURE_MUTATION, { shortId }, signal);
        return unwrapMutationResult("DeleteAdventure", data.deleteAdventure);
    }

    async restoreAdventure(shortId, signal) {
        const data = await this.request("RestoreAdventure", QUERIES.RESTORE_ADVENTURE_MUTATION, { shortId }, signal);
        return unwrapMutationResult("RestoreAdventure", data.restoreAdventure);
    }

    async getScenario(shortId, viewPublished = true, signal) {
        const data = await this.request(
            "GetScenarioDetails",
            QUERIES.GET_SCENARIO_QUERY,
            { shortId, viewPublished },
            signal
        );
        return data.scenario;
    }

    async createScenario(input, signal) {
        const scenarioInput = {
            title: input.title,
            description: input.description || "",
            prompt: input.prompt || "",
            memory: input.memory || "",
            authorsNote: input.authorsNote || "",
            scriptsEnabled: input.scriptsEnabled !== undefined ? input.scriptsEnabled : true,
            ...input
        };
        const data = await this.request(
            "NewMenuCreateScenario",
            QUERIES.CREATE_SCENARIO_MUTATION,
            { input: scenarioInput },
            signal
        );
        const created = data.createScenario;

        if (created.success && created.scenario && input.gameCode) {
            try {
                const scriptRes = await this.updateScenarioScripts(created.scenario.shortId, input.gameCode, signal);
                if (scriptRes.scenario?.state?.scripts) {
                    created.scenario.state.scripts = scriptRes.scenario.state.scripts;
                }
            } catch (err) {
                console.warn(`[AIDGraphQLClient] Warning: Failed to upload initial gameCode scripts: ${err.message}`);
            }
        }

        if (created.success && created.scenario) {
            const updates = { shortId: created.scenario.shortId };
            if (input.scriptsEnabled !== false) {
                updates.scriptsEnabled = true;
            }
            if (input.isScript) {
                updates.isScript = true;
            }
            try {
                await this.updateScenario(updates, signal);
            } catch (err) {
                console.warn(`[AIDGraphQLClient] Warning: Failed to persist scenario flags: ${err.message}`);
            }
        }

        return created;
    }

    async updateScenario(input, signal) {
        const data = await this.request("UpdateScenario", QUERIES.UPDATE_SCENARIO_MUTATION, { input }, signal);
        return unwrapMutationResult("UpdateScenario", data.updateScenario);
    }

    async updateScenarioScripts(shortId, scripts, signal) {
        const gameCode = {
            sharedLibrary: scripts.sharedLibrary || "",
            onInput: scripts.onInput || "",
            onModelContext: scripts.onModelContext || "",
            onOutput: scripts.onOutput || ""
        };
        const data = await this.request(
            "UpdateScenarioScripts",
            QUERIES.UPDATE_SCENARIO_SCRIPTS_MUTATION,
            { shortId, gameCode },
            signal
        );
        return unwrapMutationResult("UpdateScenarioScripts", data.updateScenarioScripts);
    }

    async deleteScenario(shortId, signal) {
        const data = await this.request("DeleteScenario", QUERIES.DELETE_SCENARIO_MUTATION, { shortId }, signal);
        return unwrapMutationResult("DeleteScenario", data.deleteScenario);
    }

    async restoreScenario(shortId, signal) {
        const data = await this.request("RestoreScenario", QUERIES.RESTORE_SCENARIO_MUTATION, { shortId }, signal);
        return unwrapMutationResult("RestoreScenario", data.restoreScenario);
    }

    async publishScenario(shortId, publication = {}, options = {}) {
        const data = await this.request("PublishScenario", QUERIES.PUBLISH_SCENARIO_MUTATION, {
            shortId,
            pub: publication,
            force: options.force
        }, { signal: options.signal, force: options.force });
        return data.publishScenario;
    }

    async scenarioVisibility(input, options = {}) {
        const reqOpts = (options && "aborted" in options)
            ? { signal: options }
            : (options || {});
        const variables = {
            shortId: input.shortId,
            visibility: input.visibility,
            unpublish: input.unpublish,
            asScript: input.asScript
        };
        const data = await this.request(
            "ScenarioVisibility",
            QUERIES.SCENARIO_VISIBILITY_MUTATION,
            variables,
            { signal: reqOpts.signal, force: reqOpts.force }
        );
        return unwrapMutationResult("ScenarioVisibility", data.scenarioVisibility);
    }

    async aiModerateScenario(input, signal) {
        const data = await this.request(
            "AiModerateScenario",
            QUERIES.AI_MODERATE_SCENARIO_MUTATION,
            { input },
            signal
        );
        return data.aiModerateScenario;
    }

    async confirmAiModeration(input, signal) {
        const data = await this.request(
            "ConfirmAiModeration",
            QUERIES.CONFIRM_AI_MODERATION_MUTATION,
            { input },
            signal
        );
        return data.confirmAiModeration;
    }

    async playAdventure(scenarioShortId, options = {}) {
        let prompt = options.prompt;
        let memory = options.memory;
        let authorsNote = options.authorsNote;
        const viewPublished = options.viewPublished !== undefined ? options.viewPublished : false;

        if (prompt === undefined || memory === undefined) {
            try {
                const scn = await this.getScenario(scenarioShortId, viewPublished);
                if (scn?.state) {
                    if (prompt === undefined) prompt = scn.state.prompt || "";
                    if (memory === undefined) memory = scn.state.plotEssentials || "";
                    if (authorsNote === undefined) authorsNote = scn.state.authorsNote || "";
                }
            } catch (_) {}
        }

        const data = await this.request("SimpleStartAddAdventure", QUERIES.PLAY_ADVENTURE_MUTATION, {
            scenarioShortId,
            prompt,
            memory,
            authorsNote,
            viewPublished
        });
        const playAdv = data.playAdventure;

        if (playAdv.success && playAdv.adventure?.shortId) {
            try {
                const advScripts = await this.getAdventureScripts(playAdv.adventure.shortId);
                for (const s of advScripts) {
                    try {
                        await this.setAdventureScriptEnabled(playAdv.adventure.shortId, s.shortId, true);
                    } catch (_) {}
                }
                if (scenarioShortId) {
                    try {
                        await this.setAdventureScriptEnabled(playAdv.adventure.shortId, scenarioShortId, true);
                    } catch (_) {}
                }
            } catch (_) {}
        }

        return playAdv;
    }

    async setAdventureScriptEnabled(adventureShortId, scriptShortId, enabled = true, signal) {
        const data = await this.request(
            "SetAdventureScriptEnabled",
            QUERIES.SET_ADVENTURE_SCRIPT_ENABLED_MUTATION,
            { adventureShortId, scriptShortId, enabled },
            signal
        );
        return unwrapMutationResult("SetAdventureScriptEnabled", data.setAdventureScriptEnabled);
    }

    async attachAdventureScript(adventureShortId, scriptShortId, signal) {
        const data = await this.request(
            "AttachAdventureScript",
            QUERIES.ATTACH_ADVENTURE_SCRIPT_MUTATION,
            { adventureShortId, scriptShortId },
            signal
        );
        return unwrapMutationResult("AttachAdventureScript", data.attachAdventureScript);
    }

    async detachAdventureScript(adventureShortId, scriptShortId, signal) {
        const data = await this.request(
            "DetachAdventureScript",
            QUERIES.DETACH_ADVENTURE_SCRIPT_MUTATION,
            { adventureShortId, scriptShortId },
            signal
        );
        return unwrapMutationResult("DetachAdventureScript", data.detachAdventureScript);
    }

    async reorderAdventureScript(adventureShortId, scriptShortId, direction, signal) {
        const data = await this.request(
            "ReorderAdventureScript",
            QUERIES.REORDER_ADVENTURE_SCRIPT_MUTATION,
            { adventureShortId, scriptShortId, direction },
            signal
        );
        return unwrapMutationResult("ReorderAdventureScript", data.reorderAdventureScript);
    }

    async attachScenarioScript(scenarioShortId, scriptShortId, signal) {
        const data = await this.request(
            "AttachScenarioScript",
            QUERIES.ATTACH_SCENARIO_SCRIPT_MUTATION,
            { scenarioShortId, scriptShortId },
            signal
        );
        return unwrapMutationResult("AttachScenarioScript", data.attachScenarioScript);
    }

    async detachScenarioScript(scenarioShortId, scriptShortId, signal) {
        const data = await this.request(
            "DetachScenarioScript",
            QUERIES.DETACH_SCENARIO_SCRIPT_MUTATION,
            { scenarioShortId, scriptShortId },
            signal
        );
        return unwrapMutationResult("DetachScenarioScript", data.detachScenarioScript);
    }

    async setScenarioScriptEnabled(scenarioShortId, scriptShortId, enabled = true, signal) {
        const data = await this.request(
            "SetScenarioScriptEnabled",
            QUERIES.SET_SCENARIO_SCRIPT_ENABLED_MUTATION,
            { scenarioShortId, scriptShortId, enabled },
            signal
        );
        return unwrapMutationResult("SetScenarioScriptEnabled", data.setScenarioScriptEnabled);
    }

    async reorderScenarioScript(scenarioShortId, scriptShortId, direction, signal) {
        const data = await this.request(
            "ReorderScenarioScript",
            QUERIES.REORDER_SCENARIO_SCRIPT_MUTATION,
            { scenarioShortId, scriptShortId, direction },
            signal
        );
        return unwrapMutationResult("ReorderScenarioScript", data.reorderScenarioScript);
    }

    async getScenarioScripts(scenarioShortId, signal) {
        const data = await this.request(
            "GetScenarioScripts",
            QUERIES.GET_SCENARIO_SCRIPTS_QUERY,
            { scenarioShortId },
            signal
        );
        return data.scenarioScripts || [];
    }

    async getAdventureScripts(adventureShortId, signal) {
        const data = await this.request(
            "GetAdventureScripts",
            QUERIES.GET_ADVENTURE_SCRIPTS_QUERY,
            { adventureShortId },
            signal
        );
        return data.adventureScripts || [];
    }

    async actionRequest(input, signal) {
        const data = await this.request("ActionRequest", QUERIES.ACTION_REQUEST_MUTATION, { input }, signal);
        return data.actionRequest;
    }

    async cancelActionRequest(input, signal) {
        const data = await this.request(
            "CancelActionRequest",
            QUERIES.CANCEL_ACTION_REQUEST_MUTATION,
            { input },
            signal
        );
        return data.cancelActionRequest;
    }

    async checkActionRequest(input, signal) {
        const data = await this.request("CheckActionRequest", QUERIES.CHECK_ACTION_REQUEST_MUTATION, { input }, signal);
        return data.checkActionRequest;
    }

    async saveSettings(settings, adventureShortId = undefined, signal = undefined) {
        const variables = { settings };
        if (adventureShortId !== undefined) variables.adventureShortId = adventureShortId;
        const data = await this.request("SaveUserSettings", QUERIES.SAVE_SETTINGS_MUTATION, variables, signal);
        return unwrapMutationResult("SaveUserSettings", data.saveSettings);
    }

    async getImageLibrary(ownerId, options = {}, signal = undefined) {
        const variables = { ownerId };
        if (options?.first !== undefined) variables.first = options.first;
        if (options?.after) variables.after = options.after;
        const data = await this.request("ImageLibrary", QUERIES.IMAGE_LIBRARY_QUERY, variables, signal);
        return data.imageLibrary || null;
    }

    async getImageLibraryFacets(ownerId, signal = undefined) {
        const data = await this.request("ImageLibraryFacets", QUERIES.IMAGE_LIBRARY_FACETS_QUERY, { ownerId }, signal);
        return data.imageLibraryFacets || null;
    }

    async updateImageLibraryImages(input, signal = undefined) {
        const variables = {
            ownerId: input.ownerId,
            ids: input.ids
        };
        if (input.removed !== undefined) variables.removed = input.removed;
        if (input.favorite !== undefined) variables.favorite = input.favorite;
        if (input.addToCollection !== undefined) variables.addToCollection = input.addToCollection;
        if (input.removeFromCollection !== undefined) variables.removeFromCollection = input.removeFromCollection;
        if (input.title !== undefined) variables.title = input.title;
        const data = await this.request(
            "UpdateImageLibraryImages",
            QUERIES.UPDATE_IMAGE_LIBRARY_IMAGES_MUTATION,
            variables,
            signal
        );
        return unwrapMutationResult("UpdateImageLibraryImages", data.updateImageLibraryImages);
    }

    async setImageLibraryFavorite(id, favorite, signal = undefined) {
        const data = await this.request(
            "SetImageLibraryFavorite",
            QUERIES.SET_IMAGE_LIBRARY_FAVORITE_MUTATION,
            { id, favorite },
            signal
        );
        return unwrapMutationResult("SetImageLibraryFavorite", data.setImageLibraryFavorite);
    }

    async setImageLibraryRemoved(id, ownerId, removed = true, signal = undefined) {
        const data = await this.request(
            "SetImageLibraryRemoved",
            QUERIES.SET_IMAGE_LIBRARY_REMOVED_MUTATION,
            { id, ownerId, removed },
            signal
        );
        return unwrapMutationResult("SetImageLibraryRemoved", data.setImageLibraryRemoved);
    }

    async deleteImageLibraryCollection(ownerId, name, after = undefined, signal = undefined) {
        const variables = { ownerId, name };
        if (after) variables.after = after;
        const data = await this.request(
            "DeleteImageLibraryCollection",
            QUERIES.DELETE_IMAGE_LIBRARY_COLLECTION_MUTATION,
            variables,
            signal
        );
        return unwrapMutationResult("DeleteImageLibraryCollection", data.deleteImageLibraryCollection);
    }

    async getUploadAllowance(options = {}, signal = undefined) {
        const variables = {};
        if (options?.mimeType) variables.mimeType = options.mimeType;
        if (options?.purpose) variables.purpose = options.purpose;
        if (options?.filename) variables.filename = options.filename;
        const data = await this.request("UploadAllowance", QUERIES.UPLOAD_ALLOWANCE_QUERY, variables, signal);
        return data.uploadAllowance || null;
    }

    async getImage(input, signal = undefined) {
        const data = await this.request("GetImage", QUERIES.GET_IMAGE_MUTATION, { input }, signal);
        return unwrapMutationResult("GetImage", data.getImage);
    }

    async updateAdventureImage(shortId, image, generatedImageId = undefined, signal = undefined) {
        const variables = { shortId, image };
        if (generatedImageId !== undefined) variables.generatedImageId = generatedImageId;
        const data = await this.request(
            "UpdateAdventureImage",
            QUERIES.UPDATE_ADVENTURE_IMAGE_MUTATION,
            variables,
            signal
        );
        return unwrapMutationResult("UpdateAdventureImage", data.updateAdventureImage);
    }

    async updateAdventureUpload(shortId, uploadId, signal = undefined) {
        const data = await this.request(
            "UpdateAdventureUpload",
            QUERIES.UPDATE_ADVENTURE_UPLOAD_MUTATION,
            { shortId, uploadId },
            signal
        );
        return unwrapMutationResult("UpdateAdventureUpload", data.updateAdventureUpload);
    }

    async updateScenarioImage(shortId, image, signal = undefined) {
        const data = await this.request(
            "UpdateScenarioImage",
            QUERIES.UPDATE_SCENARIO_IMAGE_MUTATION,
            { shortId, image },
            signal
        );
        return unwrapMutationResult("UpdateScenarioImage", data.updateScenarioImage);
    }

    async updateScenarioUpload(shortId, uploadId, signal = undefined) {
        const data = await this.request(
            "UpdateScenarioUpload",
            QUERIES.UPDATE_SCENARIO_UPLOAD_MUTATION,
            { shortId, uploadId },
            signal
        );
        return unwrapMutationResult("UpdateScenarioUpload", data.updateScenarioUpload);
    }

    async attachImageLibraryImage(input, signal = undefined) {
        const variables = {
            id: input.id,
            contentType: input.contentType,
            shortId: input.shortId
        };
        if (input.framingUrl !== undefined) variables.framingUrl = input.framingUrl;
        const data = await this.request(
            "AttachImageLibraryImage",
            QUERIES.ATTACH_IMAGE_LIBRARY_IMAGE_MUTATION,
            variables,
            signal
        );
        return unwrapMutationResult("AttachImageLibraryImage", data.attachImageLibraryImage);
    }
}

module.exports = {
    AID_DEFAULT_ENDPOINT,
    QUERIES,
    AIDGraphQLClient,
    assertPublishAllowed,
    generateStoryCardId,
    stripAuthPrefix,
    formatFirebaseHeader,
    decodeBase64Url,
    isJwtExpired
};
