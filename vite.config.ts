import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { WEDDING } from './src/lib/wedding';

/** While developing, replies are saved to rsvp-local.json so the whole RSVP can be tried without Google Sheets. */
const localRsvp = (): Plugin => ({
  name: 'local-rsvp',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/api/rsvp', (req, res) => {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        res.setHeader('Content-Type', 'application/json');
        try {
          const reply = JSON.parse(body);
          if (!reply.name) throw new Error('Name is required');
          const file = path.resolve('rsvp-local.json');
          const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
          all.push({ at: new Date().toISOString(), ...reply });
          fs.writeFileSync(file, JSON.stringify(all, null, 2));
          res.end(JSON.stringify({ ok: true }));
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: String(e) }));
        }
      });
    });
  },
});

/** public/new holds the original artwork (30 MB): keep it out of the published site. */
const dropOriginals = (): Plugin => ({
  name: 'drop-originals',
  apply: 'build',
  closeBundle() { for (const d of ['new', 'pre', 'Paradise in Bolgoda Sunset Wedding Dock.png']) fs.rmSync(path.resolve('dist', d), { recursive: true, force: true }); },
});

/** Fills the names and date into index.html (page title, link previews). */
const pageDetails = (): Plugin => ({
  name: 'page-details',
  transformIndexHtml: (html) =>
    html.replaceAll('%BRIDE%', WEDDING.bride.name).replaceAll('%GROOM%', WEDDING.groom.name).replaceAll('%DATE%', WEDDING.dateText),
});

export default defineConfig({
  plugins: [react(), tailwindcss(), localRsvp(), dropOriginals(), pageDetails()],
  server: { watch: { ignored: ['**/_concert-archive/**', '**/rsvp-local.json'] } },
});
