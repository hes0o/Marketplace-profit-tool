# Trendyol seller API research

Verified against official Trendyol developer documentation on 2026-12-10. Scope: the domestic Türkiye Marketplace. This is research and endpoint selection only; it does not implement API calls.

## Access, authentication, and environments

The seller panel exposes the seller/supplier ID, API key, and API secret under Account Details / My Account Information → Integration Details. Only the master user/admin can see them. Trendyol documents Basic Authentication, with the API key as the username and API secret as the password. Requests also need a User-Agent header. Use “{sellerId} - {IntegratorName}” for an integrator, or “{sellerId} - SelfIntegration” for seller-owned software; an integrator name must be alphanumeric and at most 30 characters. Missing User-Agent is rejected with HTTP 403. Production and stage credentials differ. [Authorization](https://developers.trendyol.com/docs/2-authorization)

- Production API host: https://apigw.trendyol.com
- Stage API host: https://stageapigw.trendyol.com

Stage access requires IP authorization; production does not normally require IP authorization. Use credentials for the matching environment. [Production and Stage Environments](https://developers.trendyol.com/v2.0/docs/3-prod-stage-environments-1)

The rate limit is at most 50 requests to the same endpoint in 10 seconds. The 51st request can receive HTTP 429 with “too.many.requests”. [Authorization](https://developers.trendyol.com/docs/2-authorization)

Never put seller credentials in source control or sample files. Trendyol warns that API credentials can perform integration operations and should not be posted publicly. [Authorization](https://developers.trendyol.com/docs/2-authorization)

## Candidate endpoints

| Data | Production endpoint | Stage endpoint |
| --- | --- | --- |
| Order packages | GET /integration/order/sellers/{sellerId}/v2/orders | GET /integration/order/sellers/{sellerId}/v2/orders |
| Order package stream | GET /integration/order/sellers/{sellerId}/orders/stream | GET /integration/order/sellers/{sellerId}/orders/stream |
| Approved products | GET /integration/product/sellers/{sellerId}/products/approved | GET /integration/product/sellers/{sellerId}/products/approved |
| Return claims | GET /integration/order/sellers/{sellerId}/claims | GET /integration/order/sellers/{sellerId}/claims |
| Settlements | GET /integration/finance/che/sellers/{sellerId}/settlements | GET /integration/finance/che/sellers/{sellerId}/settlements |
| Other financial records | GET /integration/finance/che/sellers/{sellerId}/otherfinancials | GET /integration/finance/che/sellers/{sellerId}/otherfinancials |
| Paid payment orders | GET /integration/finance/che/sellers/{sellerId}/payment-order | GET /integration/finance/che/sellers/{sellerId}/payment-order |

Prepend the production or stage host above. The endpoint references are documented in [Order Packages](https://developers.trendyol.com/v3.0/docs/2-get-shipment-packages), [Approved Product Filtering v2](https://developers.trendyol.com/v2.0/docs/product-filtering-approved-products-v2), [Return Claims](https://developers.trendyol.com/docs/i%CC%87adesi-olu%C5%9Fturulan-sipari%C5%9Fleri-%C3%A7ekme-getclaims), and [Current Account Statement](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu).

## Orders

Use the Order v2 route for targeted, page-based queries. Trendyol says v2 became mandatory on 2026-10-15 and the older /orders route was scheduled for deprecation on that date. An unfiltered request returns the last week; startDate and endDate are Unix timestamps in milliseconds and may cover at most two weeks per request. The page-based service documents retrospective access to the last month and caps the accessible query window at 10,000 shipmentPackageId records. Check totalElements: a result above 10,000 is not fully pageable through this endpoint. [Order Packages](https://developers.trendyol.com/v3.0/docs/2-get-shipment-packages)

For a larger initial sync or ongoing synchronization, the domestic getShipmentPackagesStream endpoint is recommended. It exposes the last three months, limits each lastModifiedStartDate/lastModifiedEndDate range to two weeks, and uses nextCursor/hasMore instead of page/totalPages. Filter statuses with packageItemStatuses (comma-separated when selecting more than one). Its maximum size is 200, results are sorted by lastModifiedDate descending, and the guide recommends waiting at least five seconds between requests. Keep the initial filters unchanged while paging with a cursor. [Get Shipment Packages with Cursor](https://developers.trendyol.com/v2.0/docs/getshipmentpackagesstream) · [Stream reference](https://developers.trendyol.com/v2.0/reference/getshipmentpackagesstream)

Pagination starts at page=0; the documented maximum page size is 200. Useful filters include status, orderNumber, and shipmentPackageIds. Supported package statuses include Created, Picking, Invoiced, Shipped, Cancelled, Delivered, UnDelivered, Returned, AtCollectionPoint, UnSupplied, Awaiting, and Verified. The recommended sort is PackageLastModifiedDate descending. Orders in Awaiting or Verified should not be treated as confirmed sales; the docs say to wait until they become Created. [Order Packages](https://developers.trendyol.com/v3.0/docs/2-get-shipment-packages)

Order responses include package and line data. Relevant package fields include orderNumber, shipmentPackageId, status, orderDate, lastModifiedDate, currencyCode, packageGrossAmount, packageSellerDiscount, packageTyDiscount, packageTotalDiscount, and packageTotalPrice. Relevant line fields include lineId, barcode, stockCode, quantity, lineGrossAmount, lineTotalDiscount, lineSellerDiscount, lineTyDiscount, lineUnitPrice, vatRate, commission, and orderLineItemStatusName. orderDate is milliseconds in GMT+3; createdDate is milliseconds in GMT. The API also returns customer, address, and invoice fields, which are not needed for profit calculations and are intentionally omitted from the sample. [Order Packages](https://developers.trendyol.com/v3.0/docs/2-get-shipment-packages)

See [orders.json](trendyol-samples/orders.json) for a minimal, synthetic response.

## Products

The domestic Product v1 guide says those services become invalid on 2026-10-15; as of this research date, use Product Filtering - Approved Products v2. The production route is /integration/product/sellers/{sellerId}/products/approved; stage uses the same path on the stage host. The service can filter by one barcode or up to 50 barcodes. Page size is at most 100; page × size cannot exceed 10,000, after which nextPageToken supports further pages. Date filtering supports variant created, variant modified, and content modified dates. [Product v1 deprecation notice](https://developers.trendyol.com/v2.0/docs/product-filter-filterproducts) · [Approved Product Filtering v2](https://developers.trendyol.com/v2.0/docs/product-filtering-approved-products-v2)

The response can enrich an order line with product content/variant information, including barcode, stock quantity, salePrice, listPrice, VAT rate, commission, and modification dates. Treat these as current catalog values. For realized order amounts and posted commission, prefer the order line and finance settlement records rather than today's catalog price or commission rate. [Approved Product Filtering v2](https://developers.trendyol.com/v2.0/docs/product-filtering-approved-products-v2) · [Current Account Statement](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu)

See [products.json](trendyol-samples/products.json) for a minimal, synthetic response.

## Returns and claims

Use GET /integration/order/sellers/{sellerId}/claims. startDate and endDate filter the claim package's lastModifiedDate; claimIds overrides the other filters. The documented statuses are Created, WaitingInAction, Accepted, Cancelled, Rejected, Unresolved, and InAnalysis. Updated claim packages are returned by lastModifiedDate, and claimDate is milliseconds in GMT (use GMT+3 when comparing with the seller panel). Pagination starts at page=0 and the reference documents a maximum size of 200. [Return Claims guide](https://developers.trendyol.com/docs/i%CC%87adesi-olu%C5%9Fturulan-sipari%C5%9Fleri-%C3%A7ekme-getclaims) · [getClaims reference](https://developers.trendyol.com/v2.0/reference/getclaims)

Claim responses expose orderShipmentPackageId, orderLine barcode and price, and claim item status/reason fields. Use claims for the operational return workflow. Use settlements for the financial return entry. The samples show different line identifiers on the order and claim structures, so validate the exact item-level ID mapping with stage data; the proposed stable join is order shipment package ID plus barcode until that mapping is confirmed. [Return Claims guide](https://developers.trendyol.com/docs/i%CC%87adesi-olu%C5%9Fturulan-sipari%C5%9Fleri-%C3%A7ekme-getclaims) · [Order Packages](https://developers.trendyol.com/v3.0/docs/2-get-shipment-packages)

See [claims.json](trendyol-samples/claims.json) for a minimal, synthetic response.

## Settlements, fees, and payouts

Finance records are created after an order is delivered. The services are separate:

- settlements: sale, return, discount, coupon, provision, commission and delivery-fee transactions;
- otherfinancials: payment orders, deductions/invoices, transfers, return invoices, and financial corrections;
- payment-order: paid payout batches, with at most 10 records per page. Its id can be passed as paymentOrderId to settlements or otherfinancials. [Current Account Statement](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu)

Settlement rows can include barcode, orderNumber, shipmentPackageId, transactionType, commissionRate, commissionAmount, sellerRevenue, paymentOrderId, and paymentDate. transactionType is required. startDate/endDate use millisecond timestamps and the range may not exceed 15 days; size is 500 or 1,000. For payout-date filtering, paymentDate uses YYYY-MM-DD in Europe/Istanbul. [Current Account Statement](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu)

The documentation says to evaluate SellerRevenuePositive with CommissionNegative, SellerRevenueNegative with CommissionPositive, and their matching cancellation entries together. Do not sum those paired records as if they were independent costs. Use Return and related cancellation records for posted return effects. otherfinancials also requires transactionType or transactionTypes; its date window is at most 15 days and size is 500 or 1,000. It exposes platform service fee deductions and invoices, while payment-order helps reconcile a payout period. [Current Account Statement](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu)

## Third-party API-key terms

The public developer docs say credentials are visible only to the seller-panel master user and warn that the credentials can perform integration operations. They document a User-Agent format for integrator companies, but do not describe read-only scopes or a separate third-party consent/authorization flow. Therefore, the docs alone do not establish that an external profit tool may safely receive a seller's full API key. The seller/account owner should confirm the vendor arrangement with Trendyol before connecting; do not assume the key is read-only. [Authorization](https://developers.trendyol.com/docs/2-authorization) · [Production and Stage Environments](https://developers.trendyol.com/v2.0/docs/3-prod-stage-environments-1)

## Open questions

1. Does the first release cover only the domestic Türkiye Marketplace? This note assumes it does.
2. Is order history older than three months required? The page-based v2 guide documents a one-month retrospective limit and 10,000-package query cap; the stream guide documents the last three months with two-week windows. Anything older is not established by the public guides.
3. In stage data, does claim orderLine.id or claimItems.orderLineItemId map to the order lineId? The docs show identifiers but do not establish their cross-endpoint equivalence.
4. Before any third-party connection, has the seller/account owner confirmed with Trendyol that sharing these broad credentials with the selected integration is permitted?
5. Which exact finance transaction types should count toward the first version's displayed profit? Keep commission, return, delivery-fee, discounts, and deductions separate until the accounting rule is agreed.

## Decision: which endpoints we use

For a first profit view, select these endpoints:

1. getShipmentPackagesStream for ongoing synchronization and larger backfills; use page-based Order v2 for targeted queries. Both provide package status, order lines, barcode, quantity, discounts, VAT, and line price. Fetch all relevant package statuses; do not use only Created for profit reconciliation.
2. Approved Product Filtering v2 to enrich each barcode with current title, stock, current sale/list price, and catalog commission rate. Do not use Product v1.
3. getClaims to show the return workflow and connect claims to the original package/product.
4. settlements as the accounting source for posted sales, commissions, returns, discounts, delivery fees, and seller revenue.
5. otherfinancials for platform/service deductions, invoices, and corrections; payment-order when the product needs payout-period reconciliation.

Use shipmentPackageId/orderShipmentPackageId and barcode as the initial cross-service keys; verify line-level identifiers in stage. This is endpoint selection only—no API client, credentials, or integration code is part of P1-06.
