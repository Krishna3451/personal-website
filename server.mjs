import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { enqueue } from './inbox.mjs';
import { configureModel } from './model.mjs';

const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' };
const files = new Set([
  '/index.html', '/styles.css', '/public.js', '/match.js', '/app.js', '/art/landscape.js',
  '/art/icon.svg', '/art/garden.svg', '/art/desk.svg', '/art/pixels.svg'
]);

// Only the CLI opts into reading the two non-secret model settings.
export function localServer(save = enqueue, model = null) {
  return createServer(async (req, res) => {
    const send = (status, body = '', mime = 'text/plain') => {
      res.writeHead(status, {
        'Content-Type': mime + '; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'"
      });
      res.end(body);
    };
    const port = req.socket.localPort;
    const host = req.headers.host;
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(host)) return send(403);
    try {
      const generating = req.url === '/api/talk';
      if (generating && !model) return send(404, 'Not found');
      if ((req.url === '/review-question' || generating) && req.method === 'POST') {
        if (req.headers.origin !== 'http://' + host || req.headers['content-type'] !== 'application/json') return send(403);
        let body = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 2048) return send(413);
        }
        let value;
        try { value = JSON.parse(body); } catch { return send(400); }
        if (typeof value?.question !== 'string') return send(400);
        const question = value.question.trim();
        if (!question || question.length > 300 || /[\p{Cc}\p{Cf}]/u.test(question)) return send(400);
        if (generating) {
          // Consent is for the provider the visitor saw, never a client-selected route.
          if (value.modelConsent !== true || value.consentProvider !== model.provider ||
              !model.validContext(value.previousTopics) || Object.keys(value).length !== 4) return send(400);
          const pending = new AbortController();
          res.once('close', () => pending.abort());
          try {
            const result = await model.generate(question, value.previousTopics, pending.signal);
            return send(200, JSON.stringify(result), 'application/json');
          } catch {
            return send(503, 'Model unavailable');
          }
        }
        if (value.consent !== true || Object.hasOwn(value, 'modelConsent') || Object.hasOwn(value, 'consentProvider')) return send(400);
        await save(question);
        return send(201);
      }
      const path = req.url === '/' ? '/index.html' : req.url;
      if (req.method !== 'GET' || !files.has(path)) return send(404, 'Not found');
      let contents = await readFile(new URL('.' + path, import.meta.url));
      if (path === '/index.html' && model) {
        contents = contents.toString().replace('data-model="off"', 'data-model="' + model.provider + '"');
      }
      send(200, contents, types[path.split('.').pop()]);
    } catch {
      send(500, 'Local operation failed');
    }
  });
}

if (import.meta.main) {
  const port = Number(process.env.PORT || 4173);
  const server = localServer(enqueue, configureModel(process.env));
  server.on('error', error => {
    console.error('Could not start the local site (' + error.code + '). Try PORT=4174 node server.mjs');
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log('Open http://127.0.0.1:' + server.address().port + '/'));
}
