function corsHeaders(request) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  };
}
function jsonResponse(data, status, request) {
  return Response.json(data, { status, headers: corsHeaders(request) });
}

function base64UrlEncode(value) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : value;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function derLength(length) {
  if (length < 128) return new Uint8Array([length]);
  const bytes = [];
  let n = length;
  while (n > 0) { bytes.unshift(n & 255); n >>>= 8; }
  return new Uint8Array([0x80 | bytes.length, ...bytes]);
}

function derTlv(tag, value) {
  const length = derLength(value.length);
  const out = new Uint8Array(1 + length.length + value.length);
  out[0] = tag;
  out.set(length, 1);
  out.set(value, 1 + length.length);
  return out;
}

function concatBytes(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
}

async function createGitHubAppJwt(appId, privateKeyPem) {
  const raw = String(privateKeyPem || "").trim();
  const isPkcs1 = raw.includes("BEGIN RSA PRIVATE KEY");
  const pem = raw.replace(/\\n/g, "\n").replace(/-----BEGIN (?:RSA )?PRIVATE KEY-----|-----END (?:RSA )?PRIVATE KEY-----|\s/g, "");
  const keyBytes = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  let pkcs8Bytes = keyBytes;
  if (isPkcs1) {
    const version = new Uint8Array([0x02, 0x01, 0x00]);
    const rsaAlgorithm = new Uint8Array([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00]);
    pkcs8Bytes = derTlv(0x30, concatBytes(version, rsaAlgorithm, derTlv(0x04, keyBytes)));
  }
  const key = await crypto.subtle.importKey("pkcs8", pkcs8Bytes, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(JSON.stringify({ iat: now - 60, exp: now + 540, iss: String(appId) }));
  const unsigned = header + "." + payload;
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  return unsigned + "." + base64UrlEncode(new Uint8Array(signature));
}


async function handleAutoRepairStatus(request, env) {
  if (request.method !== "GET") return jsonResponse({ error: "Method not allowed" }, 405, request);
  const expected = String(env.AUTO_REPAIR_DASHBOARD_TOKEN || "");
  const supplied = String(request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied || supplied !== expected) return jsonResponse({ error: "Unauthorized" }, 401, request);
  const missing = ["GITHUB_APP_ID", "GITHUB_APP_PRIVATE_KEY", "GITHUB_APP_INSTALLATION_ID"].filter(k => !env[k]);
  if (missing.length) return jsonResponse({ error: "GitHub App integration is not configured.", missing }, 503, request);
  try {
    const jwt = await createGitHubAppJwt(env.GITHUB_APP_ID, env.GITHUB_APP_PRIVATE_KEY);
    const tokenResponse = await fetch("https://api.github.com/app/installations/" + encodeURIComponent(env.GITHUB_APP_INSTALLATION_ID) + "/access_tokens", {
      method: "POST",
      headers: { Authorization: "Bearer " + jwt, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.token) {
      console.error("GitHub App token exchange failed:", tokenResponse.status);
      return jsonResponse({ error: "GitHub App authentication failed. Check App ID, private key, installation ID and permissions." }, 502, request);
    }
    const ghHeaders = { Authorization: "Bearer " + tokenData.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    const repositories = [];
    for (let page = 1; page <= 10; page++) {
      const response = await fetch("https://api.github.com/installation/repositories?per_page=100&page=" + page, { headers: ghHeaders });
      const data = await response.json();
      if (!response.ok) throw new Error("GitHub repository listing failed (" + response.status + ")");
      repositories.push(...(data.repositories || []));
      if (!data.repositories || data.repositories.length < 100) break;
    }
    const results = [];
    for (let i = 0; i < repositories.length; i += 8) {
      const batch = await Promise.all(repositories.slice(i, i + 8).map(async repository => {
        const fullName = repository.full_name;
        const branchResponse = await fetch("https://api.github.com/repos/" + fullName + "/branches/universal-auto-repair", { headers: ghHeaders });
        if (branchResponse.status === 404) return { name: fullName, private: repository.private, branch: "not-installed", status: "not-configured", latestRun: null };
        if (!branchResponse.ok) return { name: fullName, private: repository.private, branch: "unknown", status: "error", latestRun: null };
        const runsResponse = await fetch("https://api.github.com/repos/" + fullName + "/actions/runs?branch=universal-auto-repair&per_page=3", { headers: ghHeaders });
        const runsData = await runsResponse.json();
        const latest = runsData.workflow_runs?.[0];
        return {
          name: fullName,
          private: repository.private,
          branch: "universal-auto-repair",
          status: latest ? (latest.status === "completed" ? latest.conclusion : latest.status) : "not-run",
          latestRun: latest ? { id: latest.id, name: latest.name, status: latest.status, conclusion: latest.conclusion, createdAt: latest.created_at, url: latest.html_url } : null
        };
      }));
      results.push(...batch);
    }
    const counts = {
      total: results.length,
      configured: results.filter(x => x.branch === "universal-auto-repair").length,
      success: results.filter(x => x.status === "success").length,
      failed: results.filter(x => x.status === "failure").length,
      running: results.filter(x => ["queued", "pending", "in_progress", "waiting"].includes(x.status)).length,
      notConfigured: results.filter(x => x.status === "not-configured").length
    };
    return jsonResponse({ ok: true, generatedAt: new Date().toISOString(), counts, repositories: results }, 200, request);
  } catch (error) {
    console.error("Auto-repair dashboard status failed:", String(error?.message || error).slice(0, 180));
    return jsonResponse({ error: "Could not load GitHub repository status. Check the GitHub App installation and permissions." }, 502, request);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request) });
    if (url.pathname === "/api/auto-repair/status") return handleAutoRepairStatus(request, env);
    if (env.ASSETS && typeof env.ASSETS.fetch === "function") return env.ASSETS.fetch(request);
    return jsonResponse({ error: "Static assets binding is unavailable." }, 404, request);
  }
};
