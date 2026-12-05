export const DEFAULT_BASE_URL = "https://api.sayod111.com";

export class RadarClient {
  constructor({ apiKey = null, baseUrl = DEFAULT_BASE_URL, timeoutMs = 30000 } = {}) {
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2147483647) {
      throw new RangeError("timeoutMs must be a positive integer up to 2147483647");
    }
    this.timeoutMs = timeoutMs;
    this.apiKey = apiKey ? String(apiKey).trim() : null;
    this.baseUrl = String(baseUrl).replace(/\/+$/, "");
    if (this.apiKey && new URL(this.baseUrl).protocol !== "https:") {
      throw new Error("An API key requires an HTTPS baseUrl");
    }
  }

  async _req(method, path, { params = null, body = null, auth = false } = {}) {
    if (auth && !this.apiKey) throw new Error("Paid endpoint requires apiKey (dp_live_...).");
    let url = this.baseUrl + path;
    if (params) {
      const sp = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
      }
      const qs = sp.toString();
      if (qs) url += "?" + qs;
    }
    const headers = { Accept: "application/json" };
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`;
    const opts = { method, headers, signal: AbortSignal.timeout(this.timeoutMs) };
    if (this.apiKey) opts.redirect = "error";
    if (body !== null) {
      headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(url, opts);
    const ct = res.headers.get("content-type") || "";
    const raw = await res.text();
    let parsed = raw;
    if (raw && ct.includes("application/json")) {
      try {
        parsed = JSON.parse(raw);
      } catch (error) {
        if (res.ok) throw error;
      }
    }
    if (!res.ok) {
      const error = new Error(`HTTP ${res.status}`);
      error.status = res.status;
      error.body = parsed;
      throw error;
    }
    return parsed;
  }

  freshness() { return this._req("GET", "/v1/freshness"); }
  health() { return this._req("GET", "/v1/health"); }
  liveAudit(domain, mode = "shopify") { return this._req("POST", "/v1/public/live-audit", { body: { domain, mode } }); }
  cachedAudit(domain, mode = "shopify") {
    return this._req("POST", "/v1/public/live-audit", { body: { domain, mode, cached_only: true } });
  }
  riaSearch({ q = "", state = "", mismatchOnly = false, limit = 15 } = {}) {
    return this._req("GET", "/v1/public/ria-search", { params: { q, state, mismatch_only: mismatchOnly ? 1 : 0, limit } });
  }
  biotechSearch({ q = "", state = "", agency = "", limit = 15 } = {}) {
    return this._req("GET", "/v1/public/biotech-search", { params: { q, state, agency, limit } });
  }
  sample(vertical, format = "json") { return this._req("GET", `/v1/public/sample/${vertical}`, { params: { format } }); }
  me() { return this._req("GET", "/v1/me", { auth: true }); }
  radar(vertical, { limit = 50, minScore = 0, deltaOnly = false, cursor = null } = {}) {
    const params = { limit, min_score: minScore, delta_only: deltaOnly ? 1 : 0 };
    if (cursor !== null) params[vertical === "ria_wealth" ? "after_crd" : "after_id"] = cursor;
    return this._req("GET", `/v1/radar/${vertical}`, { params, auth: true });
  }
  createAlert({ feedType, targetEndpoint, cadence = "weekly" }) {
    return this._req("POST", "/v1/alerts", { body: { feed_type: feedType, delivery_channel: "webhook", target_endpoint: targetEndpoint, cadence }, auth: true });
  }
}
