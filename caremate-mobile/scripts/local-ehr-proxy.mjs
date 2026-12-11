/**
 * Lets the iOS simulator reach a localhost EHR.
 *
 * Medplum answers on :8103 and sends the login browser to :3000. The simulator
 * cannot open the Mac's loopback, so this forwards those two ports on the LAN
 * address and rewrites the login redirect. FHIR calls go straight to :8103.
 *
 *   8113 -> 127.0.0.1:8103
 *   3010 -> 127.0.0.1:3000
 */
import http from 'node:http';
import { networkInterfaces } from 'node:os';

const LOOPBACK = new Set(['localhost', '127.0.0.1', '::1']);
const ROUTES = [
  { listen: 8113, target: 8103 },
  { listen: 3010, target: 3000 },
];

function lanHost() {
  const nets = networkInterfaces();
  const preferred = ['en0', 'en1'];
  const lists = [
    ...preferred.flatMap((name) => nets[name] ?? []),
    ...Object.entries(nets)
      .filter(([name]) => !preferred.includes(name))
      .flatMap(([, list]) => list ?? []),
  ];
  const match = lists.find((net) => net.family === 'IPv4' && !net.internal);
  if (!match) {
    throw new Error('No LAN address found for the EHR proxy.');
  }
  return match.address;
}

function rewriteLocation(value, host) {
  try {
    const url = new URL(value, 'http://localhost');
    if (!LOOPBACK.has(url.hostname)) return value;
    if (url.port === '3000') {
      url.hostname = host;
      url.port = '3010';
    } else if (url.port === '8103') {
      url.hostname = host;
      url.port = '8113';
    } else {
      url.hostname = host;
    }
    return url.toString();
  } catch {
    return value;
  }
}

function rewriteBody(text, host) {
  return text
    .replaceAll('http://localhost:8103/', `http://${host}:8103/`)
    .replaceAll('http://127.0.0.1:8103/', `http://${host}:8103/`)
    .replaceAll('http://localhost:3000/', `http://${host}:3010/`)
    .replaceAll('http://127.0.0.1:3000/', `http://${host}:3010/`);
}

function shouldRewriteBody(contentType) {
  const type = contentType.toLowerCase();
  return type.includes('javascript') || type.includes('html') || type.includes('css');
}

function listen(route, host) {
  const server = http.createServer((request, response) => {
    const headers = {
      ...request.headers,
      host: `127.0.0.1:${route.target}`,
      'accept-encoding': 'identity',
    };
    const upstream = http.request(
      {
        hostname: '127.0.0.1',
        port: route.target,
        method: request.method,
        path: request.url,
        headers,
      },
      (incoming) => {
        const chunks = [];
        incoming.on('data', (chunk) => chunks.push(chunk));
        incoming.on('end', () => {
          const source = Buffer.concat(chunks);
          const type = String(incoming.headers['content-type'] ?? '');
          const body = shouldRewriteBody(type)
            ? Buffer.from(rewriteBody(source.toString('utf8'), host))
            : source;
          const headersOut = { ...incoming.headers };
          delete headersOut['content-length'];
          delete headersOut['content-encoding'];
          delete headersOut['transfer-encoding'];
          for (const name of ['location', 'content-location']) {
            const current = headersOut[name];
            if (typeof current === 'string') headersOut[name] = rewriteLocation(current, host);
          }
          response.writeHead(incoming.statusCode ?? 502, headersOut);
          response.end(body);
        });
      },
    );
    upstream.on('error', () => {
      if (!response.headersSent) response.writeHead(502);
      response.end('EHR proxy could not reach localhost.');
    });
    request.pipe(upstream);
  });
  server.listen(route.listen, '0.0.0.0');
  return server;
}

const host = lanHost();
for (const route of ROUTES) listen(route, host);
console.log(`EHR proxy on ${host}:8113 -> localhost:8103 and ${host}:3010 -> localhost:3000`);
