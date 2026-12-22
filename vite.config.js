import zlib from 'node:zlib';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Server SIMAP/SIGMA mengirim X-Frame-Options: SAMEORIGIN sehingga browser
// menolak iframe lintas origin. Request diproxy lewat origin yang sama
// (dev: Vite, production: reverse proxy), header pemblokir dibuang, dan URL
// absolut di HTML diarahkan ke prefix proxy supaya aset dan form tetap jalan.
const PROXIES = {
  '/live/simap': 'https://simap.arffsnia.com',
  '/live/sigma': 'https://sigma.arffsnia.com',
  '/live/arff': 'https://arffsnia.com',
  '/live/sipena': 'https://sipena.arffsnia.com',
};

function rewriteBody(body, prefix, target) {
  const host = target.replace(/^https?:\/\//, '').replace(/\./g, '\.');
  let out = body.replace(new RegExp(`(?:https?:)?//${host}`, 'g'), prefix);
  // Path absolut root (src="/assets/...", action="/login") ikut ke bawah prefix proxy
  const bare = prefix.replace(/^\//, '');
  out = out.replace(
    new RegExp(`(\\b(?:href|src|action)=["'])/(?!${bare}/)`, 'g'),
    `$1${prefix}/`,
  );
  out = out.replace(/url\((['"]?)\/(?!\/)/g, `url($1${prefix}/`);
  return out;
}

function makeProxy(prefix, target) {
  return {
    target,
    changeOrigin: true,
    secure: false,
    rewrite: (path) => path.replace(new RegExp(`^${prefix}`), '') || '/',
    selfHandleResponse: true,
    configure(proxy) {
      // selfHandleResponse: Vite tidak pipe otomatis, kita kirim sendiri setelah rewrite
      proxy.on('proxyRes', (proxyRes, req, res) => {
        delete proxyRes.headers['x-frame-options'];
        delete proxyRes.headers['content-security-policy'];
        delete proxyRes.headers['content-security-policy-report-only'];
        const type = proxyRes.headers['content-type'] || '';
        if (!type.includes('text/html')) {
          res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
          proxyRes.pipe(res);
          return;
        }
        // Server bisa kirim gzip; buka dulu sebelum rewrite
        const encoding = (proxyRes.headers['content-encoding'] || '').toLowerCase();
        let stream = proxyRes;
        if (encoding === 'gzip') stream = proxyRes.pipe(zlib.createGunzip());
        else if (encoding === 'deflate') stream = proxyRes.pipe(zlib.createInflate());
        else if (encoding === 'br') stream = proxyRes.pipe(zlib.createBrotliDecompress());
        const chunks = [];
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.on('end', () => {
          const html = Buffer.concat(chunks).toString('utf8');
          const out = Buffer.from(rewriteBody(html, prefix, target), 'utf8');
          const headers = { ...proxyRes.headers };
          delete headers['content-encoding'];
          headers['content-length'] = out.length;
          res.writeHead(proxyRes.statusCode || 200, headers);
          res.end(out);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: Object.fromEntries(
      Object.entries(PROXIES).map(([prefix, target]) => [prefix, makeProxy(prefix, target)]),
    ),
  },
});
