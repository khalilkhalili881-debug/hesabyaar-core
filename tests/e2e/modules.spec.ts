/**
 * Sales / Purchase / Inventory reachability suite.
 * Verifies every certified module route responds and shows its title.
 */
import { test, expect } from "./fixtures";

const MODULES: Array<{ group: string; route: string; marker: RegExp }> = [
  // Sales
  { group: "sales", route: "/partners", marker: /partner|customer/i },
  { group: "sales", route: "/sales/customers", marker: /customer/i },
  { group: "sales", route: "/trade/quotations", marker: /quotation/i },
  { group: "sales", route: "/trade/sales-orders", marker: /sales order/i },
  { group: "sales", route: "/trade/sales-invoices", marker: /sales invoice|invoice/i },
  { group: "sales", route: "/trade/delivery-notes", marker: /delivery/i },
  { group: "sales", route: "/trade/sales-returns", marker: /return/i },
  { group: "sales", route: "/trade/credit-notes", marker: /credit note/i },
  // Purchase
  { group: "purchase", route: "/purchase/suppliers", marker: /supplier/i },
  { group: "purchase", route: "/trade/purchase-orders", marker: /purchase order/i },
  { group: "purchase", route: "/trade/purchase-invoices", marker: /purchase invoice/i },
  { group: "purchase", route: "/trade/goods-receipts", marker: /goods receipt/i },
  { group: "purchase", route: "/trade/purchase-returns", marker: /return/i },
  { group: "purchase", route: "/trade/debit-notes", marker: /debit note/i },
  // Inventory
  { group: "inventory", route: "/products", marker: /product/i },
  { group: "inventory", route: "/inventory/stock", marker: /stock/i },
  { group: "inventory", route: "/inventory/transactions", marker: /movement|transaction/i },
  { group: "inventory", route: "/inventory/alerts", marker: /alert|reorder/i },
  { group: "inventory", route: "/inventory/batches", marker: /batch/i },
  { group: "inventory", route: "/inventory/serials", marker: /serial/i },
  { group: "inventory", route: "/inventory/counts", marker: /count/i },
  { group: "inventory", route: "/master-data/warehouses", marker: /warehouse/i },
  { group: "inventory", route: "/reports/inventory-valuation", marker: /valuation/i },
  // Treasury
  { group: "treasury", route: "/treasury", marker: /treasury/i },
  { group: "treasury", route: "/treasury/receipts", marker: /receipt/i },
  { group: "treasury", route: "/treasury/payments", marker: /payment/i },
  { group: "treasury", route: "/treasury/transfers", marker: /transfer/i },
  { group: "treasury", route: "/treasury/cheques", marker: /cheque/i },
];

for (const m of MODULES) {
  test(`[${m.group}] ${m.route} reachable`, async ({ authedPage: page }) => {
    const res = await page.goto(m.route);
    expect(res?.status(), `HTTP status for ${m.route}`).toBeLessThan(400);
    await expect(page.getByText(m.marker).first()).toBeVisible({ timeout: 20_000 });
  });
}
