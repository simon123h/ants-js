import { describe, it, expect } from "vitest";
import Scent from "../src/scent";

describe("Scent", () => {
  it("should initialize with correct parameters", () => {
    const scent = new Scent(20, "red", 100);
    expect(scent.resolution).toBe(20);
    expect(scent.color).toBe("red");
    expect(scent.max).toBe(100);
  });

  it("should push scent value to memory", () => {
    const scent = new Scent(20, "red", 100);
    const x = 40;
    const y = 40;
    scent.push(x, y, 50);

    // 40/20 = 2
    expect(scent.get(x, y)).toBeGreaterThan(0);
  });

  it("should diffuse scent over time", () => {
    const scent = new Scent(20, "red", 100);
    scent.push(100, 100, 100);
    const initialVal = scent.get(100, 100);

    // Step multiple times to allow diffusion
    for (let i = 0; i < 10; i++) {
      scent.step();
    }

    // The value at the center should decrease due to decay and diffusion
    expect(scent.get(100, 100)).toBeLessThan(initialVal);
  });

  it("should conserve total mass during pure diffusion (decayRate = 0)", () => {
    const scent = new Scent(10, "red", 100, 200, 200, 10, 0);
    scent.push(100, 100, 100);
    const totalBefore = scent.data.reduce((a, b) => a + b, 0);

    for (let i = 0; i < 5; i++) {
      scent.step();
    }

    const totalAfter = scent.data.reduce((a, b) => a + b, 0);
    expect(totalAfter).toBeCloseTo(totalBefore, 0);
  });

  it("should clamp diffusionRate for numerical stability", () => {
    const scent = new Scent(10, "red", 100, 200, 200, 90, 0);
    expect(scent.diffusionRate).toBe(0.25);

    scent.push(100, 100, 100);
    for (let i = 0; i < 10; i++) {
      scent.step();
    }
    for (let i = 0; i < scent.data.length; i++) {
      expect(scent.data[i]).toBeGreaterThanOrEqual(0);
    }
  });
});
