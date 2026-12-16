import GameObject from "../gameobject";
import { game } from "../game";

export default class Sugar extends GameObject {
  max: number;
  amount: number;
  scentStrength: number;

  constructor(x?: number, y?: number) {
    super();
    this.x = x ?? 0;
    this.y = y ?? 0;
    this.width = 35;
    this.height = 35;
    this.max = game.settings.sugar_amount;
    this.amount = this.max;
    this.scentStrength = 10;
  }

  detect(ant: any): void {
    if (this.deleted || this.amount <= 0) return;
    if (ant.cargo === "corpse" && ant.carryingCorpse) {
      ant.drop_corpse();
    }
    if (ant.idle) ant.take_sugar(this);
  }

  step(): void {
    game.scents.sugar.push(this.x, this.y, this.scentStrength * 0.1818);
  }
}
