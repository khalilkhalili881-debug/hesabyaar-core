# Workflow Rules — v1.9.5

Rules are declarative conditions evaluated by the rule engine when a
document is submitted. The most-specific matching definition wins.

## Rule shape

```ts
interface RuleCondition {
  id: string;
  field: "amount" | "branchId" | "companyId" | "departmentId"
       | "role" | "currency" | "supplierId" | "customerId" | "documentType";
  operator: ">" | ">=" | "<" | "<=" | "==" | "!=" | "in" | "not-in";
  value: string | number | Array<string | number>;
}
```

## Examples

- Amount > 100,000 AFN → **PO — High Value** workflow.
- Branch == `HRT-01` → route to branch manager.
- Currency in `[USD, EUR]` → require finance manager.
- Supplier not-in `preferred` → extra review.

## Resolution

`resolveWorkflow(documentType, ctx)` returns the enabled definition whose
`rules` all match, preferring the definition with the most rules (most
specific). Absent a match, the request is stored as `draft`.
