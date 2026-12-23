import { redirects } from "../src/lib/redirects.mjs";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const port = Number(process.env.PORT ?? 4321);
const root = existsSync("dist/client") ? "dist/client" : "dist";
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
};

function resolveFile(url) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url, "http://localhost").pathname);
  } catch {
    return null;
  }

  let filePath = normalize(join(root, pathname));
  if (filePath !== root && !filePath.startsWith(root + sep)) return null;
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  } else if (!existsSync(filePath)) {
    filePath = `${filePath}.html`;
  }

  return existsSync(filePath) && statSync(filePath).isFile() ? filePath : null;
}

createServer((request, response) => {
  // The adapter writes redirects outside dist/client.
  const path = new URL(request.url, "http://localhost").pathname;
  if (Object.hasOwn(redirects, path)) {
    response.writeHead(301, { Location: redirects[path] }).end();
    return;
  }
  const filePath = resolveFile(request.url);
  const target = filePath ?? join(root, "404.html");
  const statusCode = filePath ? 200 : 404;

  response.writeHead(statusCode, {
    "Content-Type": mimeTypes[extname(target)] ?? "application/octet-stream",
  });
  createReadStream(target).pipe(response);
}).listen(port, () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
});
