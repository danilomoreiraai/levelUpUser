import { describe, expect, it } from "vitest";
import { getHorizon } from "./Horizon";

const at = (hours: number, minutes = 0) => new Date(2026, 11, 17, hours, minutes);

describe("workspace horizon", () => {
  it("uses the same trajectory and palette for the two local clock cycles", () => {
    const noon = getHorizon(at(12));
    const midnight = getHorizon(at(0));
    expect(noon).toMatchObject({ isDay: true, quarter: "afternoon", y: 18 });
    expect(midnight).toMatchObject({ isDay: false, quarter: "night", x: noon.x, y: noon.y });
  });

  it("keeps the astro on the drawn arc at intermediate hours", () => {
    const morning = getHorizon(at(9));
    const afternoon = getHorizon(at(15));
    expect(morning.y).toBeCloseTo(49);
    expect(afternoon.y).toBeCloseTo(49);
    expect(morning.x + afternoon.x).toBeCloseTo(100);
  });

  it("rises in the east, reaches its highest point and sets in the west", () => {
    const rising = getHorizon(at(6));
    const azimuth = getHorizon(at(11, 30));
    const setting = getHorizon(at(17, 59));
    expect(rising).toMatchObject({ quarter: "morning", x: 6, y: 80 });
    expect(azimuth.x).toBeGreaterThan(rising.x);
    expect(setting.x).toBeGreaterThan(azimuth.x);
    expect(azimuth.y).toBeLessThan(setting.y);
    expect(getHorizon(at(18))).toMatchObject({ isDay: false, x: 6, y: 80 });
  });
});
