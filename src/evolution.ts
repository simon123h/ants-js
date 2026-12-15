import { game } from "./game";
import Ant from "./ant";

export function respawnEvolvedAnt(ant: Ant): void {
  const nest = game.get_nest();
  if (!nest) return;

  const ants = game.ants;
  let parent = ant;
  let bestScore = -1;
  // Sample a small tournament of ants to pick a productive parent
  const sampleCount = Math.min(ants.length, 8);
  for (let i = 0; i < sampleCount; i++) {
    const candidate = ants[Math.floor(Math.random() * ants.length)];
    if (candidate !== ant && candidate.stats.score > bestScore) {
      bestScore = candidate.stats.score;
      parent = candidate;
    }
  }

  const probeVariation = (Math.random() - 0.5) * 8;
  ant.probeLength = Math.max(4, parent.probeLength + probeVariation);
  ant.default_speed = Math.max(0.5, parent.default_speed * (1 + 0.2 * (Math.random() - 0.5)));
  ant.speed = ant.default_speed;
  ant.respawn();
}
