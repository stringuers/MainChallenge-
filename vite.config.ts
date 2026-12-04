import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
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

// base relative : le dossier dist/ fonctionne à la racine d'un domaine comme dans un sous-dossier.
export default defineConfig({
  base: './',
  plugins: [react(), precacheManifest()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
