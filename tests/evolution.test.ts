import { describe, it, expect, beforeEach } from "vitest";
import { game } from "../src/game";
import Ant from "../src/ant";
import Nest from "../src/objects/nest";
import { respawnEvolvedAnt } from "../src/evolution";

describe("Evolution", () => {
  beforeEach(() => {
    game.objects = [];
    game.objMap.rebuild(game.objects);
  });

  it("should handle missing nest without throwing", () => {
    const ant = new Ant(100, 100, 24);
    expect(() => respawnEvolvedAnt(ant)).not.toThrow();
  });

  it("should respawn ant at nest with mutated parameters from colony", () => {
    const nest = new Nest(100, 100);
    game.add_object(nest);

    const lowAnt = new Ant(200, 200, 10);
    lowAnt.stats.score = 0;
    lowAnt.stats.hunger = 6000;

    const highAnt = new Ant(150, 150, 40);
    highAnt.stats.score = 10;

    game.add_object(lowAnt);
    game.add_object(highAnt);

    respawnEvolvedAnt(lowAnt);

    expect(lowAnt.x).toBe(nest.x);
    expect(lowAnt.y).toBe(nest.y);
    expect(lowAnt.stats.score).toBe(0);
    expect(lowAnt.stats.hunger).toBe(0);
    expect(lowAnt.probeLength).toBeGreaterThanOrEqual(4);
    expect(lowAnt.default_speed).toBeGreaterThanOrEqual(0.5);
  });
});
