import GameObject from "../gameobject";
import { game } from "../game";
import { respawnEvolvedAnt } from "../evolution";
import Ant from "../ant";

const FOOD_PER_ANT = 10;
const MAX_ANTS = 500;

export default class Nest extends GameObject {
  scentStrength: number;
  food: number;
  waitingCorpses: Ant[];

  constructor(x?: number, y?: number) {
    super();
    this.x = x ?? 0;
    this.y = y ?? 0;
    this.width = 120;
    this.height = 120;
    this.scentStrength = 2;
    this.food = 0;
    this.waitingCorpses = [];
  }

  detect(ant: any): void {
    if (ant.collision_timeout <= 0) {
      if (ant.cargo == "sugar") {
        ant.deploy_sugar();
        this.food++;
        if (this.food >= FOOD_PER_ANT) {
          if (this.waitingCorpses.length > 0) {
            this.food -= FOOD_PER_ANT;
            const waiting = this.waitingCorpses.pop()!;
            respawnEvolvedAnt(waiting);
          } else {
            let alive = 0;
            for (const a of game.ants) if (!a.dead) alive++;
            if (alive < MAX_ANTS) {
              this.food -= FOOD_PER_ANT;
              const child = new Ant(this.x, this.y);
              game.add_object(child);
              respawnEvolvedAnt(child);
            }
          }
        }
      } else if (ant.cargo == "corpse" && ant.carryingCorpse) {
        const corpse = ant.carryingCorpse;
        ant.carryingCorpse = null;
        ant.cargo = null;
        ant.idle = true;
        ant.direction += Math.PI;
        if (this.food >= FOOD_PER_ANT) {
          this.food -= FOOD_PER_ANT;
          respawnEvolvedAnt(corpse);
        } else {
          corpse.carriedBy = null;
          corpse.x = this.x;
          corpse.y = this.y;
          this.waitingCorpses.push(corpse);
        }
      }
      ant.collision_timeout = 10;
    }
  }

  step(): void {
    game.scents.nest.push(this.x + (Math.random() - 0.5) * 80, this.y + (Math.random() - 0.5) * 80, this.scentStrength);
    // Emergency bootstrap floor: if sugar exists on the map and colony drops below 5 alive ants, respawn one
    if (game.settings.sugar_count > 0) {
      let alive = 0;
      for (const a of game.ants) if (!a.dead) alive++;
      if (alive < 5) {
        if (this.waitingCorpses.length > 0) {
          const waiting = this.waitingCorpses.pop()!;
          respawnEvolvedAnt(waiting);
        } else if (this.food >= FOOD_PER_ANT) {
          const deadAnt = game.ants.find((a) => a.dead && !a.carriedBy);
          if (deadAnt) {
            this.food -= FOOD_PER_ANT;
            respawnEvolvedAnt(deadAnt);
          }
        }
      }
    }
  }
}
