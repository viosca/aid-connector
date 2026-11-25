/**
 * AID-LLM-connector: Core Node GraphQL Client for AI Dungeon
 *
 * Extends the universal AIDGraphQLClient with Node.js .env config,
 * Firebase email/password refresh, and CLI force-publish flags.
 */

const config = require("./config");
const { getAuthHeader, signInWithEmailPassword } = require("./auth");
const { AIDGraphQLClient } = require("./sdk");

class AIDClient extends AIDGraphQLClient {
    constructor(options = {}) {
        super({
            endpoint: options.endpoint || config.graphqlEndpoint,
            token: options.token || null,
            allowPublish: options.allowPublish,
            fetchImpl: options.fetchImpl,
            transport: options.transport,
            userAgent:
                options.userAgent ||
                "aid-connector/0.2.0 (Scenario CI/CD & Regression Testing Harness; Developer Tooling)",
            getAuthHeader:
                options.getAuthHeader ||
                (async () => {
                    if (this.token) return this.token;
                    return getAuthHeader();
                }),
            onUnauthorized:
                options.onUnauthorized ||
                (async () => {
                    if (config.email && config.password) {
                        const res = await signInWithEmailPassword(config.email, config.password);
                        return res.idToken;
                    }
                    return null;
                })
        });
    }

    async request(operationName, query, variables = {}, signalOrRetry = undefined) {
        const hasCliForce = Boolean(
            variables?.force ||
                process.env.AID_FORCE_PUBLISH === "true" ||
                process.env.AID_FORCE_PUBLISH === "1" ||
                process.argv.includes("--force")
        );
        if (typeof query === "string" && query.includes("publishScenario") && hasCliForce) {
            return super.request(operationName, query, { ...variables, force: true }, signalOrRetry);
        }
        return super.request(operationName, query, variables, signalOrRetry);
    }
}

module.exports = AIDClient;
