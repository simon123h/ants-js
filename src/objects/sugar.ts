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
    this.max = 250;
    this.amount = this.max;
    this.scentStrength = 10;
  }

  detect(ant: any): void {
    if (ant.idle) ant.take_sugar(this);
  }

  step(): void {
    // TODO: do not make this random-based
    // TODO: is this even needed?
    if (Math.random() < 0.1818) game.scents.sugar.push(this.x, this.y, this.scentStrength);
  }
}
