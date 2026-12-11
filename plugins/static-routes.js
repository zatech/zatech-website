// The production nginx serves files only (no SPA fallback), so a client-side
// route like /privacy 404s when loaded directly. After a build, copy the SPA
// shell to dist/<route>/index.html for each route so the file exists.
import fs from 'node:fs';
import path from 'node:path';

export default function staticRoutes(routes) {
  let outDir = 'dist';
  let isBuild = false;
  return {
    name: 'zatech-static-routes',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === 'build';
    },
    closeBundle() {
      if (!isBuild) return;
      const shell = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      for (const route of routes) {
        const target = path.join(outDir, route.replace(/^\/+|\/+$/g, ''), 'index.html');
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, shell);
      }
    },
  };
}
