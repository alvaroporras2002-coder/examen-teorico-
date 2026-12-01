import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url)).replace(/\/$/, "");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    const relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    const path = resolve(root, relativePath || "index.html");
    if (!path.startsWith(root + sep) || !mime[extname(path)]) {
      response.writeHead(404).end("Archivo no encontrado");
      return;
    }
    const body = await readFile(path);
    response.writeHead(200, { "Content-Type": mime[extname(path)] }).end(body);
  } catch {
    response.writeHead(404).end("Archivo no encontrado");
  }
}).listen(Number(process.env.RUTA_TICA_PORT || 4173), "0.0.0.0", () => {
  console.log("Ruta Tica disponible en el puerto " + (process.env.RUTA_TICA_PORT || 4173));
});
