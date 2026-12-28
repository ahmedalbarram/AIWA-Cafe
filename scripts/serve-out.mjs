import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const args = process.argv.slice(2);
const portIdx = args.indexOf("--port");
const PORT =
  portIdx >= 0 && args[portIdx + 1]
    ? Number.parseInt(args[portIdx + 1], 10)
    : Number.parseInt(process.env.PORT || "3000", 10);
const HOST = "127.0.0.1";
const ROOT = path.resolve(process.cwd(), "out");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".glb": "model/gltf-binary",
  ".hdr": "application/octet-stream",
  ".wasm": "application/wasm",
  ".xml": "application/xml",
};

function parseHeadersFile() {
  const filePath = path.resolve(process.cwd(), "public", "_headers");
  if (!fs.existsSync(filePath)) return [];
  const rules = [];
  let current = null;
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;
    if (!rawLine.startsWith(" ") && !rawLine.startsWith("\t")) {
      const pattern = rawLine.trim();
      const regex = new RegExp(
        "^" + pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$",
      );
      current = { regex, headers: [] };
      rules.push(current);
    } else if (current) {
      const idx = rawLine.indexOf(":");
      if (idx > 0) {
        current.headers.push([
          rawLine.slice(0, idx).trim(),
          rawLine.slice(idx + 1).trim(),
        ]);
      }
    }
  }
  return rules;
}

const headerRules = parseHeadersFile();

function applyHeaders(res, urlPath) {
  for (const rule of headerRules) {
    if (rule.regex.test(urlPath)) {
      for (const [k, v] of rule.headers) {
        res.setHeader(k, v);
      }
    }
  }
}

function safeJoin(urlPath) {
  const decoded = decodeURIComponent(urlPath);
  const rel = decoded.replace(/^\/+/, "");
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT)) return null;
  return full;
}

function resolveCandidate(urlPath) {
  const candidates = [urlPath];
  // Mirror Cloudflare Pages manifest dot-to-slash aliases for Next.js 16 RSC prefetch
  if (urlPath.includes("/__next.$d$locale.$oc$page.__PAGE__.txt")) {
    candidates.push(
      urlPath.replace(
        "/__next.$d$locale.$oc$page.__PAGE__.txt",
        "/__next.$d$locale/$oc$page/__PAGE__.txt",
      ),
    );
  }
  if (urlPath.includes("/__next._not-found.__PAGE__.txt")) {
    candidates.push(
      urlPath.replace(
        "/__next._not-found.__PAGE__.txt",
        "/__next._not-found/__PAGE__.txt",
      ),
    );
  }
  if (urlPath.includes("/__next.!KHJvb3Qp.__PAGE__.txt")) {
    candidates.push(
      urlPath.replace(
        "/__next.!KHJvb3Qp.__PAGE__.txt",
        "/__next.!KHJvb3Qp/__PAGE__.txt",
      ),
    );
  }

  for (const c of candidates) {
    const clean = c.endsWith("/") && c !== "/" ? c.slice(0, -1) : c;
    const direct = safeJoin(clean);
    if (direct && fs.existsSync(direct) && fs.statSync(direct).isFile()) {
      return direct;
    }
    const html = safeJoin(`${clean}.html`);
    if (html && fs.existsSync(html) && fs.statSync(html).isFile()) {
      return html;
    }
    const idx = safeJoin(`${clean}/index.html`);
    if (idx && fs.existsSync(idx) && fs.statSync(idx).isFile()) {
      return idx;
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const urlPath = reqUrl.pathname;

  if (urlPath === "/") {
    applyHeaders(res, urlPath);
    res.writeHead(302, { Location: "/en" });
    res.end();
    return;
  }

  const filePath = resolveCandidate(urlPath);
  if (!filePath) {
    const notFound = path.join(ROOT, "404.html");
    applyHeaders(res, urlPath);
    if (fs.existsSync(notFound)) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      if (req.method === "HEAD") res.end();
      else fs.createReadStream(notFound).pipe(res);
    } else {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
    }
    return;
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";

  applyHeaders(res, urlPath);
  res.setHeader("Content-Type", mime);
  res.setHeader("Accept-Ranges", "bytes");

  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      const start = m[1] ? Number.parseInt(m[1], 10) : 0;
      const end = m[2] ? Math.min(stat.size - 1, Number.parseInt(m[2], 10)) : stat.size - 1;
      if (start <= end && start < stat.size) {
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Content-Length": end - start + 1,
        });
        if (req.method === "HEAD") res.end();
        else fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }
  }

  res.writeHead(200, { "Content-Length": stat.size });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`AIWA static preview ready at http://${HOST}:${PORT} (serving ${ROOT})`);
});
