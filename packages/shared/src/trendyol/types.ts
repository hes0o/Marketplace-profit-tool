export interface TrendyolPage<T> {
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
  content: T[];
}

export interface OrderLine {
  quantity: number;
  stockCode: string;
  productName: string;
  contentId: number;
  sellerId: number;
  lineGrossAmount: number;
  lineTotalDiscount: number;
  lineSellerDiscount: number;
  lineTyDiscount: number;
  currencyCode: string;
  lineId: number;
  vatRate: number;
  barcode: string;
  orderLineItemStatusName: string;
  lineUnitPrice: number;
  commission: number;
}

export interface Order {
  orderNumber: string;
  supplierId: number;
  shipmentPackageId: number;
  orderDate: number;
  currencyCode: string;
  packageGrossAmount: number;
  packageSellerDiscount: number;
  packageTyDiscount: number;
  packageTotalDiscount: number;
  packageTotalPrice: number;
  lastModifiedDate: number;
  shipmentPackageStatus: string;
  status: string;
  lines: OrderLine[];
}

export interface ProductVariant {
  variantId: number;
  supplierId: number;
  barcode: string;
  commission: number;
  onSale: boolean;
  stock: {
    lastModifiedDate: number;
    quantity: number;
  };
  price: {
    salePrice: number;
    listPrice: number;
  };
  vatRate: number;
  sellerCreatedDate: number;
  sellerModifiedDate: number;
  archived: boolean;
}

export interface Product {
  contentId: number;
  productMainId: string;
  category: {
    id: number;
    name: string;
  };
  title: string;
  lastModifiedDate: number;
  variants: ProductVariant[];
}

export interface ClaimLineItem {
  id: string;
  orderLineItemId: number;
  customerClaimItemReason: {
    id: string;
    name: string;
    code: string;
  };
  claimItemStatus: {
    name: string;
  };
  resolved: boolean;
}

export interface ClaimItem {
  orderLine: {
    id: number;
    productName: string;
    barcode: string;
    merchantSku: string;
    price: number;
    vatRate: number;
    productCategory: string;
  };
  claimItems: ClaimLineItem[];
}

export interface Claim {
  id: string;
  claimId: string;
  orderNumber: string;
  claimDate: number;
  orderShipmentPackageId: number;
  items: ClaimItem[];
}

export type OrdersPage = TrendyolPage<Order>;
export type ProductsPage = TrendyolPage<Product>;
export type ClaimsPage = TrendyolPage<Claim>;
