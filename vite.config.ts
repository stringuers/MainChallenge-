import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Après le build, liste chaque fichier émis dans dist/precache-manifest.json (adresses relatives à la base).
 * Le service worker de la plateforme met exactement cette liste en cache : le musée ET le module hors ligne.
 * La version (empreinte du contenu) est inscrite dans sw.js : un navigateur n'installe un nouveau worker
 * que si ses octets changent.
 */
function precacheManifest(): Plugin {
  let outDir = 'dist';
  const skip = new Set(['sw.js', 'precache-manifest.json', 'ping.txt']);
  const groupOf = (url: string) => {
    if (url.startsWith('assets/channel-crossing/')) return 'models';
    if (/^assets\/(TunnelScene|Scene3D|IntroDiorama3D|MapIntro3D|SpecimenViewer3D|TreasureHunt3D|BuildCrossing3D|three)/i.test(url)) return 'scene3d';
    if (/^assets\/FamilyCenter-/i.test(url)) return 'games';
    if (url.startsWith('icons/') || url.endsWith('.webmanifest') || url.endsWith('favicon.svg')) return 'icons';
    return 'app';
  };
  return {
    name: 'atlas-precache-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)) : [join(dir, name)]));
      const hash = createHash('sha256');
      const files = walk(outDir)
        .map((path) => ({ path, url: relative(outDir, path).split(sep).join('/') }))
        .filter(({ url }) => !skip.has(url) && !url.endsWith('.map') && !url.endsWith('.DS_Store'))
        .sort((a, b) => a.url.localeCompare(b.url))
        .map(({ path, url }) => {
          const content = readFileSync(path);
          hash.update(url).update(content);
          return { url, bytes: content.length, group: groupOf(url) };
        });
      // la racine du site (portée du worker) : servie par la même index.html
      files.unshift({ url: './', bytes: 0, group: 'app' });
      const version = hash.digest('hex').slice(0, 12);
      writeFileSync(join(outDir, 'precache-manifest.json'), JSON.stringify({ version, files }, null, 2));
      const swPath = join(outDir, 'sw.js');
      writeFileSync(swPath, `// build ${version}\n` + readFileSync(swPath, 'utf8'));
    },
  };
}

/**
 * DocAgent — « Le Conservateur » (services/docagent, github.com/tweylib/DocAgent).
 * Ses pages (HTML, CSS, JS sans framework) sont publiées telles quelles sous /conservateur/ ; seules leurs
 * adresses absolues sont réécrites. Chaque réécriture est vérifiée : si le code d'origine change et qu'une
 * adresse n'est plus trouvée, le build échoue au lieu de publier une page cassée.
 * L'API reste sur /api/* (fonction Vercel api/index.py).
 */
function conservateurPages(): Plugin {
  const ui = fileURLToPath(new URL('./services/docagent/ui', import.meta.url));
  const pages: Record<string, { to: string; rules: [string, string, number][] }> = {
    'museum.html': {
      to: 'conservateur/index.html',
      rules: [
        ['/static/', '/conservateur/', 8],
        ['</title>', '</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">', 1],
        ['href="/review"', 'href="/conservateur/atelier.html"', 1],
        ['href="/"', 'href="/conservateur/"', 2],
        // retour vers l'Atlas des possibles, le musée qui héberge le Conservateur
        ['<a class="expert-link"', '<a href="/#/chronologie">← L’Atlas 2046</a><a class="expert-link"', 1],
      ],
    },
    'index.html': {
      to: 'conservateur/atelier.html',
      rules: [
        ['/static/', '/conservateur/', 3],
        ['</title>', '</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">', 1],
        ['href="/"', 'href="/conservateur/"', 2],
      ],
    },
    'museum.js': { to: 'conservateur/museum.js', rules: [["location.assign('/review#'", "location.assign('/conservateur/atelier.html#'", 1]] },
    'app.js': { to: 'conservateur/app.js', rules: [["location.assign('/#explorer')", "location.assign('/conservateur/#explorer')", 1]] },
  };
  return {
    name: 'docagent-conservateur-pages',
    apply: 'build',
    generateBundle() {
      for (const name of readdirSync(ui)) {
        if (!/\.(html|css|js)$/.test(name)) continue;
        let source = readFileSync(join(ui, name), 'utf8');
        const page = pages[name];
        for (const [from, to, expected] of page?.rules ?? []) {
          const found = source.split(from).length - 1;
          if (found !== expected) this.error(`DocAgent ${name} : « ${from} » trouvé ${found} fois au lieu de ${expected}. Mettre à jour vite.config.ts.`);
          source = source.split(from).join(to);
        }
        this.emitFile({ type: 'asset', fileName: page?.to ?? `conservateur/${name}`, source });
      }
    },
  };
}

// base relative : le dossier dist/ fonctionne à la racine d'un domaine comme dans un sous-dossier.
// En local, /api est relayé vers l'API DocAgent (uvicorn api.index:app --port 8000) ; sur Vercel, vercel.json s'en charge.
const api = { '/api': 'http://127.0.0.1:8000' };
export default defineConfig({
  base: './',
  plugins: [react(), conservateurPages(), precacheManifest()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { proxy: api },
  preview: { proxy: api },
});
