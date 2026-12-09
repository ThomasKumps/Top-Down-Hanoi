import { Compiler, CompilerOptions, JsonFileHandler } from 'inkjs/full';

/** Het bestand waarmee het verhaal begint; de rest komt via INCLUDE. */
export const INK_HOOFD = 'main.ink';

export type InkResultaat = { json: string | null; fouten: string[]; waarschuwingen: string[] };

/**
 * Compileert de Ink-bestanden (naam → inhoud) tot de JSON die inkjs leest. Puur: geen
 * bestandssysteem, zodat de Vite-plugin en de tests dezelfde functie gebruiken.
 */
export function compileerInk(bestanden: Record<string, string>, hoofd = INK_HOOFD): InkResultaat {
  const bron = bestanden[hoofd];
  if (bron === undefined) return { json: null, fouten: [`${hoofd} ontbreekt`], waarschuwingen: [] };
  const fouten: string[] = [];
  const waarschuwingen: string[] = [];
  const opties = new CompilerOptions(hoofd, [], false, (msg, type) => {
    // ErrorType: 0 = Author (TODO), 1 = Warning, 2 = Error
    if (type === 2) fouten.push(msg);
    else if (type === 1) waarschuwingen.push(msg);
  }, new JsonFileHandler(bestanden));
  try {
    const story = new Compiler(bron, opties).Compile();
    if (fouten.length || !story) return { json: null, fouten, waarschuwingen };
    return { json: story.ToJson() ?? null, fouten, waarschuwingen };
  } catch (e) {
    if (!fouten.length) fouten.push(String(e));
    return { json: null, fouten, waarschuwingen };
  }
}
