import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import claimsSample from "../../../../docs/trendyol-samples/claims.json";
import ordersSample from "../../../../docs/trendyol-samples/orders.json";
import productsSample from "../../../../docs/trendyol-samples/products.json";
import { createTrendyolClient, LiveTrendyolClient, MockTrendyolClient } from "../index";
import { type DatedPageParams } from "./client";

const today = new Date("2030-06-20T12:00:00.000Z");
const day = 24 * 60 * 60 * 1000;
const fullRange = {
  startDate: new Date(today.getTime() - 90 * day),
  endDate: today,
  page: 0,
  size: 100,
};

function expectShape(value: unknown, sample: unknown): void {
  if (Array.isArray(sample)) {
    expect(Array.isArray(value)).toBe(true);
    for (const item of value as unknown[]) {
      expectShape(item, sample[0]);
    }
    return;
  }

  if (sample === null || typeof sample !== "object") {
    expect(typeof value).toBe(typeof sample);
    return;
  }

  expect(value).not.toBeNull();
  expect(typeof value).toBe("object");
  expect(Object.keys(value as object).sort()).toEqual(Object.keys(sample).sort());
  for (const [key, field] of Object.entries(sample)) {
    expectShape((value as Record<string, unknown>)[key], field);
  }
}

describe("Trendyol client", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(today);
  });

  afterEach(() => vi.useRealTimers());

  test("selects the mock or the live placeholder through the same factory", async () => {
    expect(createTrendyolClient("mock")).toBeInstanceOf(MockTrendyolClient);
    const live = createTrendyolClient("live");
    expect(live).toBeInstanceOf(LiveTrendyolClient);
    await expect(live.getOrders(fullRange)).rejects.toThrow("Not implemented");
    await expect(live.getProducts(fullRange)).rejects.toThrow("Not implemented");
    await expect(live.getClaims(fullRange)).rejects.toThrow("Not implemented");
  });

  test("returns the complete, linked dataset in the documented sample shapes", async () => {
    const client = createTrendyolClient("mock");
    const orders = await client.getOrders(fullRange);
    const products = await client.getProducts(fullRange);
    const claims = await client.getClaims(fullRange);

    expectShape(orders, ordersSample);
    expectShape(products, productsSample);
    expectShape(claims, claimsSample);
    expect(orders.content.length).toBeGreaterThanOrEqual(20);
    expect(orders.content.filter(({ lines }) => lines.length >= 2).length).toBeGreaterThanOrEqual(2);
    expect(orders.content.some(({ status }) => status === "Cancelled")).toBe(true);
    const lines = orders.content.flatMap(({ lines }) => lines);
    expect(new Set(lines.map(({ commission }) => commission)).size).toBeGreaterThan(1);
    expect(products.content).toHaveLength(5);
    for (const line of lines) {
      const product = products.content.find(({ contentId }) => contentId === line.contentId);
      expect(product?.variants.some(({ barcode }) => barcode === line.barcode)).toBe(true);
    }
    expect(claims.content).toHaveLength(3);
    for (const claim of claims.content) {
      const order = orders.content.find(({ shipmentPackageId }) => shipmentPackageId === claim.orderShipmentPackageId);
      expect(order?.orderNumber).toBe(claim.orderNumber);
      for (const item of claim.items) {
        for (const claimLine of item.claimItems) {
          const orderLine = order?.lines.find(({ lineId }) => lineId === claimLine.orderLineItemId);
          expect(orderLine?.barcode).toBe(item.orderLine.barcode);
        }
      }
    }
  });

  test("returns consecutive pages with accurate totals and a partial last page", async () => {
    const client = createTrendyolClient("mock");
    const first = await client.getOrders({ ...fullRange, size: 10 });
    const second = await client.getOrders({ ...fullRange, page: 1, size: 10 });
    const last = await client.getOrders({ ...fullRange, page: 2, size: 10 });
    expect(first).toMatchObject({ totalElements: 24, totalPages: 3, page: 0, size: 10 });
    expect([first.content.length, second.content.length, last.content.length]).toEqual([10, 10, 4]);
    const ids = [...first.content, ...second.content, ...last.content].map(({ shipmentPackageId }) => shipmentPackageId);
    expect(new Set(ids).size).toBe(24);
    expect(await client.getProducts({ page: 2, size: 2 })).toMatchObject({
      totalElements: 5,
      totalPages: 3,
      content: [expect.any(Object)],
    });
  });

  test("filters orders by inclusive dates before calculating page totals", async () => {
    const client = createTrendyolClient("mock");
    const lastWeek: DatedPageParams = { ...fullRange, size: 2, startDate: new Date(today.getTime() - 7 * day) };
    const firstPage = await client.getOrders(lastWeek);
    const lastPage = await client.getOrders({ ...lastWeek, page: 1 });
    expect(firstPage).toMatchObject({ totalElements: 3, totalPages: 2 });
    expect(firstPage.content.map(({ orderDate }) => orderDate)).toEqual([
      today.getTime(),
      today.getTime() - 3.5 * day,
    ]);
    expect(lastPage.content.map(({ orderDate }) => orderDate)).toEqual([lastWeek.startDate.getTime()]);
  });

  test("filters claims by claim date and handles an empty date range", async () => {
    const client = createTrendyolClient("mock");
    const all = await client.getClaims(fullRange);
    const date = new Date(all.content[1].claimDate);
    const filtered = await client.getClaims({ ...fullRange, startDate: date, endDate: date, size: 1 });
    expect(filtered).toMatchObject({ totalElements: 1, totalPages: 1, content: [all.content[1]] });
    expect(await client.getOrders({ ...fullRange, startDate: new Date(today.getTime() + day), endDate: new Date(today.getTime() + 2 * day) }))
      .toMatchObject({ totalElements: 0, totalPages: 0, content: [] });
  });

  test("returns empty content beyond the end while preserving page metadata", async () => {
    const client = createTrendyolClient("mock");
    const request = { ...fullRange, page: 100, size: 10 };
    const pages = await Promise.all([
      client.getOrders(request),
      client.getProducts(request),
      client.getClaims(request),
    ]);
    expect(pages.map(({ totalElements }) => totalElements)).toEqual([24, 5, 3]);
    for (const page of pages) {
      expect(page).toMatchObject({ page: 100, size: 10, content: [] });
    }
  });

  test("returns independent copies of nested fixture data", async () => {
    const client = createTrendyolClient("mock");
    const original = await client.getOrders(fullRange);
    const expectedBarcode = original.content[0].lines[0].barcode;
    original.content[0].lines[0].barcode = "changed";
    expect((await client.getOrders(fullRange)).content[0].lines[0].barcode).toBe(expectedBarcode);
  });

  test("rejects invalid pagination and date windows", async () => {
    const client = createTrendyolClient("mock");
    await expect(client.getProducts({ page: -1, size: 5 })).rejects.toThrow(RangeError);
    await expect(client.getProducts({ page: 0, size: 0 })).rejects.toThrow(RangeError);
    await expect(client.getOrders({ ...fullRange, endDate: new Date(NaN) })).rejects.toThrow(RangeError);
    await expect(client.getClaims({ ...fullRange, startDate: today, endDate: fullRange.startDate })).rejects.toThrow(RangeError);
  });
});
