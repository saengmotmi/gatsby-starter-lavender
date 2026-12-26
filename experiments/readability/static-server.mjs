import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".mp4": "video/mp4", ".xml": "application/xml", ".ico": "image/x-icon",
};

/** build/client 를 그대로 서빙한다. port 0이면 빈 포트를 쓴다. */
export async function serveStatic(directory, port = 0) {
  const root = path.resolve(directory);
  const server = http.createServer(async (request, response) => {
    try {
      let filename = path.join(root, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
      if (filename !== root && !filename.startsWith(root + path.sep)) throw new Error("Invalid path");
      if ((await fs.stat(filename)).isDirectory()) filename = path.join(filename, "index.html");
      const body = await fs.readFile(filename);
      response.writeHead(200, { "Content-Type": TYPES[path.extname(filename).toLowerCase()] ?? "application/octet-stream" });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((resolve) => server.close(resolve)) };
}

if (import.meta.filename === process.argv[1]) {
  const { origin } = await serveStatic(process.argv[2] ?? "build/client", Number(process.argv[3] ?? 0));
  console.log(origin);
}
