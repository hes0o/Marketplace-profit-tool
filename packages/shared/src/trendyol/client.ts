import type { ClaimsPage, OrdersPage, ProductsPage } from "./types";

export interface PageParams {
  page: number;
  size: number;
}

export interface DatedPageParams extends PageParams {
  startDate: Date;
  endDate: Date;
}

export interface TrendyolCredentials {
  sellerId: string;
  apiKey: string;
  apiSecret: string;
}

export interface TrendyolClient {
  getOrders(params: DatedPageParams): Promise<OrdersPage>;
  getProducts(params: PageParams): Promise<ProductsPage>;
  getClaims(params: DatedPageParams): Promise<ClaimsPage>;
}
