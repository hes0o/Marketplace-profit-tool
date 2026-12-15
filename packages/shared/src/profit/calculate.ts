export interface ProfitInput {
  unitPrice: number;
  quantity: number;
  discount: number;
  vatRate: number;
  pricesIncludeVat: boolean;
  commissionRate?: number;
  commissionAmount?: number;
  shippingShare: number;
  packagingShare: number;
  productCost: number | null;
  stopajRate: number;
  returnedQuantity: number;
  returnShippingCost: number;
}

export interface ProfitLine { key: string; labelTr: string; amount: number }
export interface ProfitResult {
  lines: ProfitLine[];
  netProfit: number | null;
  marginPercent: number | null;
  warnings: string[];
}

type Fraction = { n: bigint; d: bigint };
const fraction = (n: bigint, d = 1n): Fraction => ({ n, d });
const add = (a: Fraction, b: Fraction): Fraction => fraction(a.n * b.d + b.n * a.d, a.d * b.d);
const subtract = (a: Fraction, b: Fraction): Fraction => fraction(a.n * b.d - b.n * a.d, a.d * b.d);
const multiply = (a: Fraction, b: Fraction): Fraction => fraction(a.n * b.n, a.d * b.d);
const divide = (a: Fraction, b: Fraction): Fraction => fraction(a.n * b.d, a.d * b.n);

function decimal(value: number): Fraction {
  if (!Number.isFinite(value)) throw new RangeError("Expected a finite number");
  const [mantissa, exponent = "0"] = value.toString().toLowerCase().split("e");
  const [whole, decimals = ""] = mantissa.split(".");
  const power = Number(exponent) - decimals.length;
  const digits = BigInt(whole + decimals);
  return power >= 0
    ? fraction(digits * 10n ** BigInt(power))
    : fraction(digits, 10n ** BigInt(-power));
}

function roundHalfUp(value: Fraction): bigint {
  const sign = value.n < 0n ? -1n : 1n;
  const absolute = value.n * sign;
  return sign * ((absolute * 2n + value.d) / (2n * value.d));
}

function safeNumber(value: bigint): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result)) throw new RangeError("Amount exceeds the safe range");
  return result;
}

export function toKurus(value: number): number {
  return safeNumber(roundHalfUp(multiply(decimal(value), fraction(100n))));
}

export function fromKurus(value: number): number {
  if (!Number.isSafeInteger(value)) throw new RangeError("Expected integer kuruş");
  return value / 100;
}

function money(value: number): Fraction {
  if (value < 0) throw new RangeError("Money must be non-negative");
  return fraction(BigInt(toKurus(value)));
}

function rate(value: number): Fraction {
  if (value < 0 || value > 100) throw new RangeError("Rate must be between 0 and 100");
  return divide(decimal(value), fraction(100n));
}

function quantity(value: number, minimum: number): bigint {
  if (!Number.isSafeInteger(value) || value < minimum) throw new RangeError("Invalid quantity");
  return BigInt(value);
}

export function calculateProfit(input: ProfitInput): ProfitResult {
  const units = quantity(input.quantity, 1);
  const returned = quantity(input.returnedQuantity, 0);
  if (returned > units) throw new RangeError("Returned quantity exceeds sold quantity");
  const sale = subtract(multiply(money(input.unitPrice), fraction(units)), money(input.discount));
  if (sale.n < 0n) throw new RangeError("Discount exceeds the line sale");
  const vatFactor = add(fraction(1n), rate(input.vatRate));
  const gross = input.pricesIncludeVat ? sale : multiply(sale, vatFactor);
  const revenue = input.pricesIncludeVat ? divide(sale, vatFactor) : sale;
  const retained = fraction(units - returned, units);
  const commission = input.commissionAmount !== undefined
    ? money(input.commissionAmount)
    : multiply(gross, rate(input.commissionRate ?? 0));
  if (input.commissionRate !== undefined) rate(input.commissionRate);
  const retainedRevenue = multiply(revenue, retained);
  const cost = input.productCost === null ? null : multiply(money(input.productCost), fraction(units - returned));
  const deductions = [
    { key: "return", labelTr: "İade edilen satış (KDV hariç)", value: multiply(revenue, fraction(returned, units)) },
    { key: "commission", labelTr: "Komisyon", value: multiply(commission, retained) },
    { key: "shipping", labelTr: "Kargo payı", value: money(input.shippingShare) },
    { key: "packaging", labelTr: "Paketleme payı", value: money(input.packagingShare) },
    ...(cost === null ? [] : [{ key: "cost", labelTr: "Ürün maliyeti", value: cost }]),
    { key: "stopaj", labelTr: "Stopaj", value: multiply(retainedRevenue, rate(input.stopajRate)) },
    { key: "returnShipping", labelTr: "İade kargosu", value: money(input.returnShippingCost) },
  ];
  const values = [{ key: "revenue", labelTr: "Satış geliri (KDV hariç)", value: revenue },
    ...deductions.map(({ key, labelTr, value }) => ({ key, labelTr, value: subtract(fraction(0n), value) }))];
  const total = values.reduce((sum, line) => add(sum, line.value), fraction(0n));
  const roundedTotal = roundHalfUp(total);
  const lines = values.map(({ key, labelTr, value }) => ({ key, labelTr, amount: fromKurus(safeNumber(roundHalfUp(value))) }));
  const displayedTotal = lines.reduce((sum, line) => sum + BigInt(toKurus(line.amount)), 0n);
  const adjustment = roundedTotal - displayedTotal;
  if (adjustment !== 0n) lines.push({ key: "rounding", labelTr: "Yuvarlama farkı", amount: fromKurus(safeNumber(adjustment)) });
  const warnings: string[] = [];
  if (cost === null) warnings.push("Ürün maliyeti girilmediği için kâr hesaplanamadı.");
  if (input.commissionAmount === undefined && input.commissionRate === undefined) {
    warnings.push("Komisyon bilgisi girilmediği için komisyon sıfır kabul edildi.");
  }
  if (retainedRevenue.n === 0n) warnings.push("Gelir sıfır olduğu için kâr marjı hesaplanamadı.");
  return {
    lines,
    netProfit: cost === null ? null : fromKurus(safeNumber(roundedTotal)),
    marginPercent: cost === null || retainedRevenue.n === 0n ? null
      : safeNumber(roundHalfUp(multiply(divide(total, retainedRevenue), fraction(10000n)))) / 100,
    warnings,
  };
}

export function splitShipping(
  orderShipping: number,
  lines: ReadonlyArray<{ unitPrice: number; quantity: number; discount?: number }>,
): number[] {
  const shipping = money(orderShipping).n;
  const weights = lines.map((line) => {
    const weight = subtract(multiply(money(line.unitPrice), fraction(quantity(line.quantity, 1))), money(line.discount ?? 0));
    if (weight.n < 0n) throw new RangeError("Discount exceeds the line sale");
    return weight.n;
  });
  if (!weights.length) {
    if (shipping !== 0n) throw new RangeError("Cannot allocate shipping without lines");
    return [];
  }
  const sum = weights.reduce((a, b) => a + b, 0n);
  let remaining = shipping;
  return weights.map((weight, index) => {
    const share = index === weights.length - 1 ? remaining
      : roundHalfUp(fraction(shipping * (sum === 0n ? 1n : weight), sum === 0n ? BigInt(weights.length) : sum));
    const capped = share > remaining ? remaining : share;
    remaining -= capped;
    return fromKurus(safeNumber(capped));
  });
}
