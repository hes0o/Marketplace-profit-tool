import { describe, expect, test } from "vitest";
import { calculateProfit, fromKurus, splitShipping, toKurus, type ProfitInput } from "./calculate";

const example: ProfitInput = {
  unitPrice: 120,
  quantity: 1,
  discount: 0,
  vatRate: 20,
  pricesIncludeVat: true,
  commissionRate: 15,
  shippingShare: 10,
  packagingShare: 2,
  productCost: 40,
  stopajRate: 1,
  returnedQuantity: 0,
  returnShippingCost: 0,
};

describe("calculateProfit", () => {
  test("matches the worked example", () => {
    // 120 / 1.20 = 100; 100 - 18 - 10 - 2 - 40 - 1 = 29 TL.
    const result = calculateProfit(example);
    expect(result.netProfit).toBe(29);
    expect(result.marginPercent).toBe(29);
    expect(result.warnings).toEqual([]);
    expect(result.lines.reduce((sum, line) => sum + toKurus(line.amount), 0)).toBe(2900);
  });

  test("applies a total discount to three units", () => {
    const result = calculateProfit({ ...example, quantity: 3, discount: 36 });
    // 324 / 1.2 = 270; commission 48.60, cost 120, stopaj 2.70.
    expect(result.netProfit).toBe(86.7);
  });

  test("prefers the supplied commission amount and matches the rate", () => {
    expect(calculateProfit({ ...example, commissionAmount: 18 }).netProfit).toBe(29);
    expect(calculateProfit({ ...example, commissionAmount: 0 }).netProfit).toBe(47);
    expect(calculateProfit({ ...example, commissionAmount: 18, commissionRate: 90 }).netProfit).toBe(29);
  });

  test("handles full and partial returns", () => {
    const full = calculateProfit({ ...example, returnedQuantity: 1, returnShippingCost: 8 });
    expect(full.netProfit).toBe(-20);
    expect(full.marginPercent).toBeNull();
    const partial = calculateProfit({ ...example, quantity: 2, returnedQuantity: 1, returnShippingCost: 8 });
    expect(partial.netProfit).toBe(21);
    expect(partial.marginPercent).toBe(21);
  });

  test("reports missing product cost", () => {
    const result = calculateProfit({ ...example, productCost: null });
    expect(result.netProfit).toBeNull();
    expect(result.marginPercent).toBeNull();
    expect(result.warnings).toHaveLength(1);
  });

  test("warns when commission is missing", () => {
    const result = calculateProfit({ ...example, commissionRate: undefined });
    expect(result.netProfit).toBe(47);
    expect(result.warnings).toHaveLength(1);
  });

  test("supports prices excluding VAT", () => {
    expect(calculateProfit({ ...example, unitPrice: 100, pricesIncludeVat: false }).netProfit).toBe(29);
  });

  test("rounds half up and reconciles displayed lines", () => {
    expect(toKurus(1.005)).toBe(101);
    expect(toKurus(-1.005)).toBe(-101);
    expect(fromKurus(101)).toBe(1.01);
    const result = calculateProfit({ ...example, unitPrice: 10, vatRate: 18, commissionRate: 12.5 });
    expect(result.lines.reduce((sum, line) => sum + toKurus(line.amount), 0)).toBe(toKurus(result.netProfit!));
  });

  test("rejects invalid quantities, discounts, rates and amounts", () => {
    for (const change of [{ quantity: 0 }, { returnedQuantity: 2 }, { discount: 121 },
      { vatRate: -1 }, { stopajRate: 101 }, { shippingShare: NaN }, { productCost: -1 }]) {
      expect(() => calculateProfit({ ...example, ...change })).toThrow(RangeError);
    }
  });
});

describe("splitShipping", () => {
  test("allocates by discounted line value and preserves the total", () => {
    const shares = splitShipping(10, [
      { unitPrice: 100, quantity: 1 },
      { unitPrice: 100, quantity: 1, discount: 50 },
      { unitPrice: 50, quantity: 1 },
    ]);
    expect(shares).toEqual([5, 2.5, 2.5]);
    const thirds = splitShipping(10, Array.from({ length: 3 }, () => ({ unitPrice: 1, quantity: 1 })));
    expect(thirds).toEqual([3.33, 3.33, 3.34]);
    expect(thirds.reduce((sum, value) => sum + toKurus(value), 0)).toBe(1000);
  });

  test("handles zero values and empty orders", () => {
    expect(splitShipping(0.02, Array.from({ length: 4 }, () => ({ unitPrice: 0, quantity: 1 }))))
      .toEqual([0.01, 0.01, 0, 0]);
    expect(splitShipping(0, [])).toEqual([]);
    expect(() => splitShipping(1, [])).toThrow(RangeError);
  });
});
