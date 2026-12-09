import { Story } from 'inkjs';
import json from 'virtual:ink-story';

/** Een nieuw verhaal uit de gecompileerde Ink (hoofdstuk 7). */
export function maakStory(): Story {
  return new Story(json);
}

/** Namen van alle knopen, zonder de interne van Ink (die beginnen met een punt of 'global'). */
export function knopen(story: Story): string[] {
  const namen = [...story.mainContentContainer.namedContent.keys()];
  return namen.filter((n) => !n.startsWith('.') && n !== 'global decl').sort();
}
