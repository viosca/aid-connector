/**
 * AID-LLM-connector: Unit & Connection Tests
 */

const assert = require("assert");
const { AIDClient, config } = require("../src");

async function runTests() {
    console.log("==================================================================");
    console.log("  🧪 Running AID-LLM-connector Unit & Connectivity Tests");
    console.log("==================================================================");

    // Test 1: Client initialization
    console.log("• Test 1: AIDClient initialization with default config...");
    const client = new AIDClient();
    assert.strictEqual(client.endpoint, config.graphqlEndpoint, "Client endpoint should match config");
    console.log("  ✔ Passed.");

    // Test 2: Custom endpoint options
    console.log("• Test 2: AIDClient initialization with custom options...");
    const custom = new AIDClient({ endpoint: "https://custom.endpoint/graphql", token: "custom-token" });
    assert.strictEqual(custom.endpoint, "https://custom.endpoint/graphql");
    assert.strictEqual(custom.token, "custom-token");
    console.log("  ✔ Passed.");

    // Test 3: Operation name validation
    console.log("• Test 3: Missing operationName should throw descriptive error...");
    let threw = false;
    try {
        await client.request("", "{ test }");
    } catch (e) {
        threw = true;
        assert(e.message.includes("operationName"), "Error message should mention operationName");
    }
    assert(threw, "Request without operationName must throw");
    console.log("  ✔ Passed.");

    // Test 4: Live server probe
    console.log("• Test 4: Live reachability check to AI Dungeon GraphQL endpoint...");
    let connected = false;
    try {
        await client.request("PingCheck", "query PingCheck { __typename }");
        connected = true;
    } catch (err) {
        // Unauthenticated error is expected and proves the GraphQL server is alive and responding
        if (err.message.includes("Not authorized") || err.message.includes("UNAUTHENTICATED")) {
            connected = true;
        } else {
            console.warn("  Probe warning:", err.message);
        }
    }
    assert(connected, "Should establish connection with AI Dungeon GraphQL endpoint");
    console.log("  ✔ Passed: AI Dungeon API is reachable.");

    // Test 5: Local Dev Bridge server lifecycle
    console.log("• Test 5: Local Dev Bridge server startup and /status endpoint...");
    const { startBridge } = require("../src/bridge");
    const testBridgePort = 8798;
    const bridgeServer = startBridge(testBridgePort);
    try {
        const bRes = await fetch(`http://127.0.0.1:${testBridgePort}/status`);
        assert.strictEqual(bRes.status, 200);
        const bData = await bRes.json();
        assert.strictEqual(bData.status, "active");
        console.log("  ✔ Passed: Local Dev Bridge responds on port " + testBridgePort);
    } finally {
        bridgeServer.close();
    }

    // Test 6: Universal ./sdk export (browser-safe client, mutation payloads, JWT expiry, safety guard)
    console.log("• Test 6: Universal ./sdk export and CRUD payload shaping...");
    const {
        AIDGraphQLClient,
        isJwtExpired,
        formatFirebaseHeader,
        assertPublishAllowed
    } = require("../src/sdk");

    const expFuture = Math.floor(Date.now() / 1000) + 3600;
    const expPast = Math.floor(Date.now() / 1000) - 3600;
    const fakeJwt = (exp) =>
        `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.sig`;

    assert.strictEqual(isJwtExpired(fakeJwt(expFuture)), false);
    assert.strictEqual(isJwtExpired(fakeJwt(expPast)), true);
    assert.strictEqual(formatFirebaseHeader("firebase abc"), "firebase abc");
    assert.strictEqual(formatFirebaseHeader("abc"), "firebase abc");

    assert.throws(() => assertPublishAllowed("mutation PublishScenario { publishScenario(...) }"), /SAFETY GUARD/);

    let capturedCreateVars = null;
    const mockSdk = new AIDGraphQLClient({
        transport: {
            async request(opName, _q, vars) {
                if (opName === "CreateStoryCard") {
                    capturedCreateVars = vars;
                    return {
                        createStoryCard: {
                            code: "SUCCESS",
                            success: true,
                            message: "Created",
                            storyCard: { id: vars.input.id, title: vars.input.title }
                        }
                    };
                }
                return {};
            }
        }
    });
    const created = await mockSdk.createStoryCard({ shortId: "ADV1", title: "Molly", keys: "molly" });
    assert.strictEqual(created.storyCard.title, "Molly");
    assert.strictEqual(capturedCreateVars.input.contentType, "adventure");
    assert.strictEqual(capturedCreateVars.input.temperature, 1.0);

    // Settings & Image Library SDK methods
    const sdkOps = [];
    const mediaSdk = new AIDGraphQLClient({
        transport: {
            async request(opName, _q, vars) {
                sdkOps.push({ opName, vars });
                if (opName === "SaveUserSettings") {
                    return { saveSettings: { code: "SUCCESS", success: true, user: { id: "u1", settings: vars.settings } } };
                }
                if (opName === "ImageLibrary") {
                    return { imageLibrary: { items: [{ id: "img1" }], endCursor: "c2", hasNextPage: true } };
                }
                if (opName === "ImageLibraryFacets") {
                    return { imageLibraryFacets: { total: 1, partial: false } };
                }
                if (opName === "UpdateImageLibraryImages") {
                    return { updateImageLibraryImages: { code: "200", success: true, updatedCount: 1 } };
                }
                if (opName === "SetImageLibraryFavorite") {
                    return { setImageLibraryFavorite: { code: "200", success: true, image: { id: vars.id, favorite: vars.favorite } } };
                }
                if (opName === "SetImageLibraryRemoved") {
                    return { setImageLibraryRemoved: { code: "200", success: true } };
                }
                if (opName === "DeleteImageLibraryCollection") {
                    return { deleteImageLibraryCollection: { code: "200", success: true, updatedCount: 2 } };
                }
                if (opName === "UploadAllowance") {
                    return {
                        uploadAllowance: {
                            dailyUploadCount: 1,
                            directUploadUrl: "https://api.aidungeon.com/asset-image-upload?grant=test",
                            fileId: "up1",
                            fileUploadCooldown: false
                        }
                    };
                }
                if (opName === "GetImage") {
                    return {
                        getImage: {
                            code: 200,
                            success: true,
                            message: "Retrieved image successfully",
                            action: { id: vars.input.actionId || "2", type: "see", imageUrl: "https://images.aidungeon.com/test.jpg" }
                        }
                    };
                }
                if (opName === "UpdateAdventureUpload") {
                    return { updateAdventureUpload: { code: 200, success: true, adventure: { id: "a1", shortId: vars.shortId, image: "https://images.aidungeon.com/adv.png" } } };
                }
                if (opName === "UpdateScenarioUpload") {
                    return { updateScenarioUpload: { code: 200, success: true, scenario: { id: "s1", shortId: vars.shortId, image: "https://images.aidungeon.com/scn.png" } } };
                }
                if (opName === "UpdateAdventureImage") {
                    return { updateAdventureImage: { code: 200, success: true, adventure: { id: "a1", shortId: vars.shortId, image: vars.image } } };
                }
                if (opName === "UpdateScenarioImage") {
                    return { updateScenarioImage: { code: 200, success: true, scenario: { id: "s1", shortId: vars.shortId, image: vars.image } } };
                }
                if (opName === "AttachImageLibraryImage") {
                    return { attachImageLibraryImage: { code: 200, success: true, imageUrl: "https://images.aidungeon.com/attached.png" } };
                }
                return {};
            }
        }
    });
    const savedSettings = await mediaSdk.saveSettings({ theme: "dark" });
    assert.strictEqual(savedSettings.user.settings.theme, "dark");
    const libPage = await mediaSdk.getImageLibrary("u1", { first: 50, after: "c1" });
    assert.strictEqual(libPage.items[0].id, "img1");
    assert.strictEqual(libPage.endCursor, "c2");
    const facets = await mediaSdk.getImageLibraryFacets("u1");
    assert.strictEqual(facets.total, 1);
    const updImg = await mediaSdk.updateImageLibraryImages({ ownerId: "u1", ids: ["img1"], title: "Hero" });
    assert.strictEqual(updImg.updatedCount, 1);
    const favImg = await mediaSdk.setImageLibraryFavorite("img1", true);
    assert.strictEqual(favImg.image.favorite, true);
    const remImg = await mediaSdk.setImageLibraryRemoved("img1", "u1", true);
    assert.strictEqual(remImg.success, true);
    const delCol = await mediaSdk.deleteImageLibraryCollection("u1", "Portraits");
    assert.strictEqual(delCol.updatedCount, 2);
    const allowance = await mediaSdk.getUploadAllowance({ mimeType: "image/png", filename: "test.png" });
    assert.strictEqual(allowance.fileId, "up1");
    const gotImg = await mediaSdk.getImage({ adventureId: "a1", actionId: "2", imageText: "lantern" });
    assert.strictEqual(gotImg.action.imageUrl, "https://images.aidungeon.com/test.jpg");
    const advUp = await mediaSdk.updateAdventureUpload("ADV1", "up1");
    assert.strictEqual(advUp.adventure.image, "https://images.aidungeon.com/adv.png");
    const scnUp = await mediaSdk.updateScenarioUpload("SCN1", "up1");
    assert.strictEqual(scnUp.scenario.image, "https://images.aidungeon.com/scn.png");
    const advImg = await mediaSdk.updateAdventureImage("ADV1", "https://images.aidungeon.com/a.png");
    assert.strictEqual(advImg.adventure.image, "https://images.aidungeon.com/a.png");
    const scnImg = await mediaSdk.updateScenarioImage("SCN1", "https://images.aidungeon.com/s.png");
    assert.strictEqual(scnImg.scenario.image, "https://images.aidungeon.com/s.png");
    const attached = await mediaSdk.attachImageLibraryImage({ id: "img1", contentType: "scenario", shortId: "SCN1" });
    assert.strictEqual(attached.imageUrl, "https://images.aidungeon.com/attached.png");
    assert.strictEqual(sdkOps.length, 14);

    console.log("  ✔ Passed: Universal ./sdk verified.");

    // Test 7: Universal ./browser-auth export
    console.log("• Test 7: Universal ./browser-auth token storage and fetch observer...");
    const { BrowserAidAuth } = require("../src/browser-auth");
    const memStore = new Map();
    const validTok = fakeJwt(expFuture);
    const bAuth = new BrowserAidAuth({
        storageCache: {
            get: (k) => memStore.get(k) ?? null,
            set: (k, v) => memStore.set(k, v)
        },
        targetWindow: {
            localStorage: {
                length: 1,
                key: () => "firebase:authUser:apiKey:[DEFAULT]",
                getItem: () => JSON.stringify({ stsTokenManager: { accessToken: validTok } })
            }
        }
    });
    const header = await bAuth.getAuthHeader();
    assert.strictEqual(header, `firebase ${validTok}`);
    assert.strictEqual(memStore.get("aid_last_auth_token"), validTok);
    console.log("  ✔ Passed: Universal ./browser-auth verified.");

    console.log("------------------------------------------------------------------");
    console.log("🎉 ALL TESTS PASSED (100% OPERATIONAL)");
    console.log("==================================================================");
}

runTests().catch(err => {
    console.error("❌ Test suite failed:", err);
    process.exit(1);
});
