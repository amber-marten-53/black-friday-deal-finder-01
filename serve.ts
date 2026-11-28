import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const documentRoot = fileURLToPath(new URL('./app/', import.meta.url));
const portFlag = process.argv.indexOf('--port');
const port = Number(portFlag < 0 ? 8091 : process.argv[portFlag + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Choose a valid --port between 1 and 65535.');
}
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
    const filename = resolve(documentRoot, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!filename.startsWith(resolve(documentRoot) + sep)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const bytes = await readFile(filename);
    response.writeHead(200, {
      'Content-Type': contentTypes[extname(filename)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : bytes);
  } catch {
    response.writeHead(404).end('Local file not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Deal Ledger preview: http://127.0.0.1:${port}/`);
});
