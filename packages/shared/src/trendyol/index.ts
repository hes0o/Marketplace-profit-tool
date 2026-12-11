import type { TrendyolClient, TrendyolCredentials } from "./client";
import { LiveTrendyolClient } from "./live-client";
import { MockTrendyolClient } from "./mock-client";

export type { DatedPageParams, PageParams, TrendyolClient, TrendyolCredentials } from "./client";
export { LiveTrendyolClient, MockTrendyolClient };
export type {
  Claim,
  ClaimItem,
  ClaimLineItem,
  ClaimsPage,
  Order,
  OrderLine,
  OrdersPage,
  Product,
  ProductVariant,
  ProductsPage,
  TrendyolPage,
} from "./types";

export function createTrendyolClient(
  mode: "mock" | "live",
  _credentials?: TrendyolCredentials,
): TrendyolClient {
  return mode === "mock" ? new MockTrendyolClient() : new LiveTrendyolClient();
}
