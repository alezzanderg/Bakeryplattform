import { expect, test } from "vitest";
import { formatMoney } from "@/lib/format";
import { createFormatters } from "@/lib/dashboard/settings";
import { formatPrice } from "@/lib/billing/stripe";
test("formato", () => {
  expect(formatMoney(85, "USD")).toBe("85.00 US$");
  expect(formatMoney(1840.5, "USD")).toBe("1,840.50 US$");
  expect(formatMoney(-12.3, "USD")).toBe("-12.30 US$");
  expect(formatMoney(1840.5, "EUR")).toBe("1,840.50 €");
  expect(formatMoney(1840.5, "MXN")).toBe("1,840.50 MXN");
  expect(formatMoney(1840.5, "COP")).toBe("1,841 COP");
  expect(createFormatters({ currency: "USD", locale: "es-ES", weightUnit: "kg", hourlyLaborRate: 18 }).formatCurrency(85)).toBe("85.00 US$");
  expect(formatPrice({ id: "p", interval: "month", amount: 1900, currency: "USD" } as never)).toBe("19.00 US$");
});
