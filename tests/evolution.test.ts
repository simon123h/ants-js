import { describe, it, expect, beforeEach } from "vitest";
import { game } from "../src/game";
import Ant from "../src/ant";
import Nest from "../src/objects/nest";
import { evolveAnts } from "../src/evolution";

describe("Evolution", () => {
  beforeEach(() => {
    game.objects = [];
    game.objMap.rebuild(game.objects);
  });

  it("should handle empty colony without throwing", () => {
    expect(() => evolveAnts(1)).not.toThrow();
  });

  it("should replace low-score ant with offspring of top-score ant", () => {
    const nest = new Nest(100, 100);
    game.add_object(nest);

    const lowAnt = new Ant(100, 100, 10);
    lowAnt.stats.score = 0;

    const highAnt = new Ant(100, 100, 40);
    highAnt.stats.score = 10;

    game.add_object(lowAnt);
    game.add_object(highAnt);

    evolveAnts(1);
    game.step(); // compact deleted lowAnt

    expect(lowAnt.deleted).toBe(true);
    expect(game.ants.length).toBe(2);
    // All surviving/new ants should have scores reset after evolution
    for (const ant of game.ants) {
      expect(ant.stats.score).toBe(0);
    }
  });
});
