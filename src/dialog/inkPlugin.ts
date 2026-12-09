import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { compileerInk } from './inkCompile.ts';

const ID = 'virtual:ink-story';
const OPGELOST = '\0' + ID;

/** Leest alle .ink-bestanden uit een map (naam → inhoud). */
export function leesInkMap(map: string): Record<string, string> {
  const uit: Record<string, string> = {};
  for (const naam of readdirSync(map)) if (naam.endsWith('.ink')) uit[naam] = readFileSync(join(map, naam), 'utf8');
  return uit;
}

/**
 * Vite-plugin: `import story from 'virtual:ink-story'` geeft de gecompileerde JSON van ink/.
 * Een compileerfout breekt de build af; in `npm run dev` verschijnt ze als foutmelding, en
 * een gewijzigd .ink-bestand herlaadt de pagina.
 */
export function inkPlugin(map: string): Plugin {
  return {
    name: 'ink',
    resolveId: (id) => (id === ID ? OPGELOST : null),
    load(id) {
      if (id !== OPGELOST) return null;
      const bestanden = leesInkMap(map);
      for (const naam of Object.keys(bestanden)) this.addWatchFile(join(map, naam));
      const r = compileerInk(bestanden);
      for (const w of r.waarschuwingen) this.warn(w);
      if (!r.json) this.error('Ink compileert niet:\n' + r.fouten.join('\n'));
      return `export default ${JSON.stringify(r.json)};`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.endsWith('.ink')) return;
      const mod = server.moduleGraph.getModuleById(OPGELOST);
      if (mod) server.moduleGraph.invalidateModule(mod);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}
