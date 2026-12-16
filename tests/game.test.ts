import { describe, it, expect, beforeEach } from "vitest";
import { AntGame, game } from "../src/game";
import GameObject from "../src/gameobject";
import Nest from "../src/objects/nest";
import Sugar from "../src/objects/sugar";
import Ant from "../src/ant";

describe("AntGame", () => {
  it("should initialize with explicit world dimensions", () => {
    const sim = new AntGame(400, 300);
    expect(sim.width).toBe(400);
    expect(sim.height).toBe(300);
    expect(sim.objects).toEqual([]);
  });

  it("should compact deleted objects on step without skipping active objects", () => {
    const sim = new AntGame(400, 300);
    const stepped: string[] = [];

    class TrackedObject extends GameObject {
      id: string;
      constructor(id: string) {
        super(10, 10);
        this.id = id;
      }
      step(): void {
        stepped.push(this.id);
      }
    }

    const a = new TrackedObject("a");
    const b = new TrackedObject("b");
    const c = new TrackedObject("c");
    sim.add_object(a);
    sim.add_object(b);
    sim.add_object(c);

    sim.remove_object(b);
    sim.step();

    expect(stepped).toEqual(["a", "c"]);
    expect(sim.objects).toEqual([a, c]);
  });

  it("should defer objects added during step to the next tick", () => {
    const sim = new AntGame(400, 300);
    let spawnedStepped = false;

    class Spawner extends GameObject {
      step(): void {
        const child = new (class extends GameObject {
          step(): void {
            spawnedStepped = true;
          }
        })(20, 20);
        sim.add_object(child);
      }
    }

    sim.add_object(new Spawner(10, 10));
    sim.step();
    expect(spawnedStepped).toBe(false);

    sim.step();
    expect(spawnedStepped).toBe(true);
  });

  it("should run a headless multi-step simulation without DOM", () => {
    game.objects = [];
    game.objMap.rebuild(game.objects);

    const nest = new Nest(100, 100);
    const sugar = new Sugar(150, 150);
    game.add_object(nest);
    game.add_object(sugar);
    for (let i = 0; i < 5; i++) {
      game.add_object(new Ant(nest.x, nest.y, 24));
    }

    expect(() => {
      for (let i = 0; i < 50; i++) game.step();
    }).not.toThrow();
  });

  it("should die out when there is no sugar and no stored food at the nest", () => {
    game.objects = [];
    game.ants.length = 0;
    game.objMap.rebuild(game.objects);
    game.settings.sugar_count = 0;

    const nest = new Nest(100, 100);
    game.add_object(nest);
    for (let i = 0; i < 5; i++) {
      game.add_object(new Ant(nest.x, nest.y, 24));
    }

    for (let i = 0; i < 12005; i++) {
      game.step();
    }

    expect(nest.food).toBe(0);
    expect(game.ants.every((ant) => ant.dead)).toBe(true);
  });
});
