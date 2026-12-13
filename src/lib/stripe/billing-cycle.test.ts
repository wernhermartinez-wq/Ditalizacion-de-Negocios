import { describe, expect, it } from "vitest";
import { getFirstChargeAfterSetupAnchor, getNextBillingAnchor } from "./billing-cycle";

describe("getNextBillingAnchor", () => {
  it("ancla al día 15 del mismo mes antes del corte de invierno", () => {
    const result = getNextBillingAnchor(new Date("2026-01-02T12:00:00Z"));
    expect(result).toEqual({
      chargeImmediately: false,
      unix: Date.parse("2026-01-14T23:00:00Z") / 1000,
    });
  });

  it("ancla al siguiente mes después del día 15 y respeta horario de verano", () => {
    const result = getNextBillingAnchor(new Date("2026-03-20T12:00:00Z"));
    expect(result.unix).toBe(Date.parse("2026-04-14T22:00:00Z") / 1000);
    expect(result.chargeImmediately).toBe(false);
  });

  it("cobra inmediatamente durante todo el día 15 de Berlín", () => {
    expect(getNextBillingAnchor(new Date("2026-07-14T22:00:00Z"))).toEqual({
      chargeImmediately: true,
      unix: null,
    });
    expect(getNextBillingAnchor(new Date("2026-07-15T21:59:59Z"))).toEqual({
      chargeImmediately: true,
      unix: null,
    });
  });
});

describe("getFirstChargeAfterSetupAnchor", () => {
  it("fija el día 15 del mes siguiente tanto el día 1 como el 14, el 15 o el 30", () => {
    const expected = Date.parse("2026-01-14T23:00:00Z") / 1000;
    for (const day of ["2025-12-01", "2025-12-14", "2025-12-15", "2025-12-20"]) {
      expect(getFirstChargeAfterSetupAnchor(new Date(`${day}T12:00:00Z`)).unix).toBe(expected);
    }
  });

  it("cruza el cambio de año y respeta horario de verano", () => {
    expect(getFirstChargeAfterSetupAnchor(new Date("2026-12-31T12:00:00Z")).unix).toBe(Date.parse("2027-01-14T23:00:00Z") / 1000);
    expect(getFirstChargeAfterSetupAnchor(new Date("2026-03-10T12:00:00Z")).unix).toBe(Date.parse("2026-04-14T22:00:00Z") / 1000);
  });
});
