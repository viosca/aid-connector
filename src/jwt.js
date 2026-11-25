/**
 * Universal JWT helpers with zero Node-only dependencies.
 */

function stripAuthPrefix(token) {
    if (!token || typeof token !== "string") return "";
    return token.replace(/^(firebase|bearer)\s+/i, "").trim();
}

function formatFirebaseHeader(token) {
    const clean = stripAuthPrefix(token);
    return clean ? `firebase ${clean}` : "";
}

function decodeBase64Url(str) {
    const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    if (typeof globalThis.atob === "function") {
        const binary = globalThis.atob(padded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        if (typeof TextDecoder !== "undefined") {
            return new TextDecoder().decode(bytes);
        }
        return binary;
    }
    throw new Error("Base64 decoding is unavailable in this runtime (missing globalThis.atob).");
}

function isJwtExpired(token, nowMs = Date.now()) {
    try {
        const raw = stripAuthPrefix(token);
        const parts = raw.split(".");
        if (parts.length !== 3) return false;
        const payload = JSON.parse(decodeBase64Url(parts[1]));
        if (!payload || typeof payload.exp !== "number") return false;
        return nowMs >= payload.exp * 1000 - 60000;
    } catch (_) {
        return false;
    }
}

module.exports = {
    stripAuthPrefix,
    formatFirebaseHeader,
    decodeBase64Url,
    isJwtExpired
};
