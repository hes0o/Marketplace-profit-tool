import type { DatedPageParams, PageParams, TrendyolClient } from "./client";
import type { ClaimsPage, OrdersPage, ProductsPage } from "./types";

export class LiveTrendyolClient implements TrendyolClient {
  async getOrders(_params: DatedPageParams): Promise<OrdersPage> {
    throw new Error("Not implemented");
  }

  async getProducts(_params: PageParams): Promise<ProductsPage> {
    throw new Error("Not implemented");
  }

  async getClaims(_params: DatedPageParams): Promise<ClaimsPage> {
    throw new Error("Not implemented");
  }
}
