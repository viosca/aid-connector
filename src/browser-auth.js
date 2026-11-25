/**
 * Browser-safe AI Dungeon Firebase token discovery & fetch observer.
 * Zero Node-only dependencies; compatible with Tampermonkey, Web Workers, and page contexts.
 */

const { stripAuthPrefix, formatFirebaseHeader, isJwtExpired } = require("./jwt");

class BrowserAidAuth {
    constructor(options = {}) {
        this.activeToken = null;
        this.apiEndpoint = options.endpoint || "https://api.aidungeon.com/graphql";
        this.storageCache = options.storageCache || null;
        this.targetWindow = options.targetWindow || (typeof globalThis !== "undefined" ? globalThis : null);
        this.onTokenChange = options.onTokenChange || null;
    }

    setToken(token) {
        const clean = stripAuthPrefix(token);
        if (!clean || clean.length <= 20) return null;
        const changed = this.activeToken !== clean;
        this.activeToken = clean;
        try {
            this.storageCache?.set("aid_last_auth_token", clean);
        } catch (_) {}
        if (changed && typeof this.onTokenChange === "function") {
            try {
                this.onTokenChange(clean);
            } catch (_) {}
        }
        return clean;
    }

    getTokenFromStorage() {
        const win = this.targetWindow;
        if (!win) return null;

        const storages = [];
        try { if (win.localStorage) storages.push(win.localStorage); } catch (_) {}
        try { if (win.sessionStorage) storages.push(win.sessionStorage); } catch (_) {}

        for (const st of storages) {
            try {
                for (let i = 0; i < st.length; i++) {
                    const key = st.key(i);
                    if (
                        key &&
                        (key.startsWith("firebase:authUser:") ||
                            key.includes("authUser") ||
                            key === "sessionTransferToken")
                    ) {
                        const raw = st.getItem(key);
                        if (!raw) continue;
                        try {
                            const data = JSON.parse(raw);
                            const tok = data?.stsTokenManager?.accessToken || data?.accessToken || data?.token;
                            if (tok && typeof tok === "string" && tok.length > 20 && !isJwtExpired(tok)) {
                                return tok;
                            }
                        } catch (_) {
                            if (typeof raw === "string" && raw.length > 30 && raw.startsWith("eyJ") && !isJwtExpired(raw)) {
                                return raw;
                            }
                        }
                    }
                }
            } catch (_) {}
        }
        return null;
    }

    async getTokenFromIndexedDb() {
        const win = this.targetWindow;
        const idb = win?.indexedDB || (typeof indexedDB !== "undefined" ? indexedDB : null);
        if (!idb) return null;

        try {
            return await new Promise((resolve) => {
                const req = idb.open("firebaseLocalStorageDb");
                req.onsuccess = () => {
                    try {
                        const db = req.result;
                        if (!db.objectStoreNames.contains("firebaseLocalStorage")) return resolve(null);
                        const tx = db.transaction("firebaseLocalStorage", "readonly");
                        const store = tx.objectStore("firebaseLocalStorage");
                        const getAll = store.getAll();
                        getAll.onsuccess = () => {
                            const items = getAll.result || [];
                            for (const item of items) {
                                const tok = item?.value?.stsTokenManager?.accessToken;
                                if (tok && !isJwtExpired(tok)) {
                                    return resolve(tok);
                                }
                            }
                            resolve(null);
                        };
                        getAll.onerror = () => resolve(null);
                    } catch (_) {
                        resolve(null);
                    }
                };
                req.onerror = () => resolve(null);
            });
        } catch (_) {
            return null;
        }
    }

    async retrieveToken() {
        if (this.activeToken && !isJwtExpired(this.activeToken)) {
            return this.activeToken;
        }

        const stToken = this.getTokenFromStorage();
        if (stToken) {
            return this.setToken(stToken);
        }

        try {
            const cached = this.storageCache?.get("aid_last_auth_token");
            if (cached && !isJwtExpired(cached)) {
                return this.setToken(cached);
            }
        } catch (_) {}

        const idbToken = await this.getTokenFromIndexedDb();
        if (idbToken) {
            return this.setToken(idbToken);
        }

        return this.activeToken;
    }

    async getAuthHeader() {
        const tok = await this.retrieveToken();
        return formatFirebaseHeader(tok);
    }

    installFetchObserver(win = this.targetWindow) {
        if (!win || typeof win.fetch !== "function") return () => {};
        const origFetch = win.fetch;
        const self = this;

        win.fetch = async function (...args) {
            try {
                const [res, init] = args;
                const url = typeof res === "string" ? res : res?.url;
                if (url && url.includes("graphql")) {
                    self.apiEndpoint = url;
                }
                if (init && init.headers) {
                    let auth = null;
                    if (typeof init.headers.get === "function") {
                        auth = init.headers.get("Authorization") || init.headers.get("authorization");
                    } else if (typeof init.headers === "object") {
                        auth = init.headers["Authorization"] || init.headers["authorization"];
                    }
                    if (auth && typeof auth === "string") {
                        self.setToken(auth);
                    }
                }
            } catch (_) {}
            return origFetch.apply(this, args);
        };

        return () => {
            win.fetch = origFetch;
        };
    }
}

module.exports = {
    BrowserAidAuth
};
