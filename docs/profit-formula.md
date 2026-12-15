# Profit calculation

The shared function estimates profit for one order line in TL. It uses the following working assumptions. Confirm them with a seller or accountant before treating the result as an accounting figure. No seller interview confirming these rules is recorded in the repository yet.

## Rules

1. The line sale is unit price times quantity minus the total line discount. When prices include VAT, divide the discounted sale by `1 + VAT rate / 100` to get revenue excluding VAT. Otherwise the supplied prices and discount exclude VAT already.
2. `productCost` is the cost per unit excluding recoverable VAT. A missing cost makes profit and margin unknown. The function reports a warning.
3. Use the supplied commission amount when available. Otherwise calculate the rate on the discounted sale including VAT, using the VAT rate to reconstruct the gross amount when needed. If both are missing, use zero and add a warning. Treat the supplied amount as the full line commission before returns. Confirm the commission base and any VAT on commission with the seller.
4. Allocate order shipping in proportion to each line's discounted sale value. If all values are zero, split equally. Round each share to kuruş and put the remaining amount on the last line. Pass the resulting share to the calculation. Packaging is also a line share supplied by the caller.
5. A returned quantity reduces revenue and commission proportionally. Assume returned items can be resold, so only retained units incur product cost. Original outbound shipping and packaging remain costs. Subtract the supplied total return shipping cost. Confirm commission reversals, damaged returns and other deductions against settlement records.
6. Estimate stopaj on retained revenue excluding VAT using the supplied rate. Treat it as a cash deduction in this estimate. [GİB guidance](https://gib.gov.tr/mevzuat/kanun/433/ozelge/38738) explains the VAT excluded base for applicable transactions. Confirm applicability and accounting treatment with an accountant. The function does not choose a tax rate.
7. Profit equals retained revenue excluding VAT minus retained commission, outbound shipping, packaging, retained product cost, stopaj and return shipping. Margin is profit divided by retained revenue excluding VAT, times 100. Margin is unknown when revenue is zero or cost is missing.
8. Monetary inputs are rounded to kuruş. Calculations use integer kuruş and rational arithmetic until output is rounded half up. Any rounding difference between displayed lines and the final profit is shown as a rounding adjustment.

Trendyol publishes separate sales, commission and return entries. Reconcile their paired settlement records before using actual posted amounts. See [Trendyol financial records](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu) and [the project API notes](trendyol-api.md). This estimate excludes other platform charges and ads.

## Worked example

One unit sold for 120 TL including 20% VAT, with no discount or return. Revenue excluding VAT is 100 TL. At 15% of 120 TL, commission is 18 TL. With shipping of 10 TL, packaging of 2 TL, cost of 40 TL and stopaj at 1% of 100 TL, profit is `100 - 18 - 10 - 2 - 40 - 1 = 29 TL`. Margin is 29%. These rates are example inputs.

## Confirmation

Pending confirmation with at least one seller or accountant. Record the date and agreed rules here after the interview, without personal contact details.
