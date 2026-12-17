import { describe, expect, it } from "vitest";

import { DEFAULTS, computeCorridor, computePilot, formatINR, pilotStatus } from "@/data/mock-data";

describe("Corridor simulator rules", () => {
  it("shows ₹19,000 savings vs SWIFT on the default ₹5L transfer", () => {
    const c = computeCorridor(DEFAULTS);
    expect(c.fees.swift).toBe(21000);
    expect(c.fees.mesh).toBe(2000);
    expect(formatINR(c.savingsVsSwift)).toBe("₹19,000");
  });

  it("with netting OFF, matches 0% and charges the SWIFT rate", () => {
    const c = computeCorridor({ ...DEFAULTS, nettingOn: false });
    expect(c.matchedPct).toBe(0);
    expect(c.partnerBankPct).toBe(100);
    expect(c.fees.mesh).toBe(c.fees.swift);
    expect(c.savingsVsSwift).toBe(0);
  });

  it("formats rupees with Indian grouping", () => {
    expect(formatINR(500000)).toBe("₹5,00,000");
    expect(formatINR(1140000)).toBe("₹11,40,000");
  });
});

describe("Pilot rules", () => {
  it("drives status from the 30% target, 15% kill line and 2% default threshold", () => {
    expect(pilotStatus(30, 1.2)).toBe("On track");
    expect(pilotStatus(29.9, 1.2)).toBe("At risk");
    expect(pilotStatus(14.9, 1.2)).toBe("Kill criteria met");
    expect(pilotStatus(40, 2.1)).toBe("Kill criteria met");
  });

  it("changes the net-match rate when the simulator changes", () => {
    const on = computePilot(DEFAULTS);
    const off = computePilot({ ...DEFAULTS, nettingOn: false });
    expect(on.status).toBe("On track");
    expect(off.netMatchPct).toBeLessThan(on.netMatchPct);
    expect(off.status).toBe("At risk");
    expect(on.pairs).toHaveLength(6);
  });
});
