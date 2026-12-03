// Serves the two origins the browser tests need:
// - the preview server (out/preview) on PREVIEW_PORT, reachable as
//   localhost and as any *.localhost subdomain,
// - the host page with the test harness on HOST_PORT (127.0.0.1).
import esbuild from "esbuild";
import fs from "fs";
import http from "http";
import pathUtils from "path";

const PREVIEW_PORT = 3100;
const HOST_PORT = 3200;

const ROOT = pathUtils.join(__dirname, "..");
const PREVIEW_DIR = pathUtils.join(ROOT, "out/preview");
const HARNESS_DIR = pathUtils.join(ROOT, "test-build");

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

function serveDir(dir: string, port: number) {
  http
    .createServer((req, res) => {
      const { pathname } = new URL(req.url ?? "/", "http://localhost");
      let filepath = pathUtils.join(dir, pathname);
      if (!filepath.startsWith(dir)) {
        res.writeHead(403).end();
        return;
      }
      if (fs.existsSync(filepath) && fs.statSync(filepath).isDirectory()) {
        filepath = pathUtils.join(filepath, "index.html");
      }
      if (!fs.existsSync(filepath)) {
        res.writeHead(404).end("Not found");
        return;
      }
      const type = TYPES[pathUtils.extname(filepath)] ?? "text/plain";
      res.writeHead(200, { "Content-Type": type });
      fs.createReadStream(filepath).pipe(res);
    })
    .listen(port);
}

async function run() {
  fs.mkdirSync(HARNESS_DIR, { recursive: true });
  await esbuild.build({
    bundle: true,
    platform: "browser",
    format: "iife",
    entryPoints: [pathUtils.join(__dirname, "harness/main.ts")],
    outfile: pathUtils.join(HARNESS_DIR, "main.js"),
  });
  fs.writeFileSync(
    pathUtils.join(HARNESS_DIR, "index.html"),
    '<!DOCTYPE html><html><body><script src="/main.js"></script></body></html>'
  );

  serveDir(PREVIEW_DIR, PREVIEW_PORT);
  serveDir(HARNESS_DIR, HOST_PORT);
  console.log(`preview :${PREVIEW_PORT}, host :${HOST_PORT}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
