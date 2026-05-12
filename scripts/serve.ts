const root = process.argv[2] ?? 'dist';
const port = Number(process.argv[3] ?? 4173);

const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.map': 'application/json; charset=utf-8',
};

Bun.serve({
  port,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
    const safePath = pathname.replace(/\.\.+/g, '').replace(/^\//, '');
    const file = Bun.file(`${root}/${safePath}`);
    if (await file.exists()) {
      const ext = safePath.match(/\.[^.]+$/)?.[0] ?? '';
      return new Response(file, { headers: { 'content-type': mime[ext] ?? 'application/octet-stream' } });
    }
    return new Response('Not found', { status: 404 });
  },
});

console.log(`Serving ${root}/ at http://localhost:${port}`);

export {};
