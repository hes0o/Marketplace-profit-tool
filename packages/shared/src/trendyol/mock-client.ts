import type { DatedPageParams, PageParams, TrendyolClient } from "./client";
import claimsFixture from "./fixtures/claims.json";
import ordersFixture from "./fixtures/orders.json";
import productsFixture from "./fixtures/products.json";
import type { ClaimsPage, OrdersPage, ProductsPage, TrendyolPage } from "./types";

const orders: OrdersPage = ordersFixture;
const products: ProductsPage = productsFixture;
const claims: ClaimsPage = claimsFixture;
const fixtureLatestOrder = Math.max(...orders.content.map(({ orderDate }) => orderDate));

function paginate<T>(items: T[], { page, size }: PageParams): TrendyolPage<T> {
  if (!Number.isSafeInteger(page) || page < 0) {
    throw new RangeError("page must be a non-negative integer");
  }
  if (!Number.isSafeInteger(size) || size < 1) {
    throw new RangeError("size must be a positive integer");
  }

  const start = page * size;
  return {
    totalElements: items.length,
    totalPages: Math.ceil(items.length / size),
    page,
    size,
    content: structuredClone(items.slice(start, start + size)),
  };
}

function withinDates<T>(
  items: T[],
  { startDate, endDate }: DatedPageParams,
  timestamp: (item: T) => number,
): T[] {
  const start = startDate.getTime();
  const end = endDate.getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
    throw new RangeError("Provide valid dates with startDate at or before endDate");
  }
  return items.filter((item) => {
    const date = timestamp(item);
    return date >= start && date <= end;
  });
}

export class MockTrendyolClient implements TrendyolClient {
  // Shift the fixture timeline once per client so pagination stays stable.
  private readonly dateOffset = Date.now() - fixtureLatestOrder;

  async getOrders(params: DatedPageParams): Promise<OrdersPage> {
    const matching = withinDates(orders.content, params, (order) => order.orderDate + this.dateOffset);
    const page = paginate(matching, params);
    for (const order of page.content) {
      order.orderDate += this.dateOffset;
      order.lastModifiedDate += this.dateOffset;
    }
    return page;
  }

  async getProducts(params: PageParams): Promise<ProductsPage> {
    const page = paginate(products.content, params);
    for (const product of page.content) {
      product.lastModifiedDate += this.dateOffset;
      for (const variant of product.variants) {
        variant.stock.lastModifiedDate += this.dateOffset;
        variant.sellerCreatedDate += this.dateOffset;
        variant.sellerModifiedDate += this.dateOffset;
      }
    }
    return page;
  }

  async getClaims(params: DatedPageParams): Promise<ClaimsPage> {
    const matching = withinDates(claims.content, params, (claim) => claim.claimDate + this.dateOffset);
    const page = paginate(matching, params);
    for (const claim of page.content) {
      claim.claimDate += this.dateOffset;
    }
    return page;
  }
}
