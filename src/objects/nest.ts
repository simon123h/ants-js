import GameObject from "../gameobject";
import { game } from "../game";
import { respawnEvolvedAnt } from "../evolution";

export default class Nest extends GameObject {
  scentStrength: number;

  constructor(x?: number, y?: number) {
    super();
    this.x = x ?? 0;
    this.y = y ?? 0;
    this.width = 120;
    this.height = 120;
    this.scentStrength = 2;
  }

  detect(ant: any): void {
    if (ant.collision_timeout <= 0) {
      if (ant.cargo == "sugar") ant.deploy_sugar();
      else if (ant.cargo == "corpse" && ant.carryingCorpse) {
        const corpse = ant.carryingCorpse;
        ant.carryingCorpse = null;
        ant.cargo = null;
        ant.idle = true;
        ant.direction += Math.PI;
        respawnEvolvedAnt(corpse);
      }
      ant.collision_timeout = 10;
    }
  }

  step(): void {
    game.scents.nest.push(this.x + (Math.random() - 0.5) * 80, this.y + (Math.random() - 0.5) * 80, this.scentStrength);
  }
}
