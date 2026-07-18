# Quick Create (v2.1.0)

Every Create dialog opened from a lookup supports the enterprise action set:

- **Save** — persists, closes, auto-selects.
- **Save & New** — persists, keeps modal open, resets form for another entry.
- **Save & Continue** — persists, keeps modal open on the saved record for
  follow-up edits (e.g. add tax rows).
- **Save & Close** — alias of Save; explicit label for POS-style flows.
- **Cancel** — discards, closes; unsaved-changes guard warns first.

Adopters wire these actions into the form footer; the framework only owns
open/close state and the auto-select handshake.

## Field templates (shipped with framework)

The Add-New forms reuse the existing full editors, so field parity is guaranteed:

- **Customer / Supplier** — Name, Mobile, Phone, Email, TIN, Address, City,
  Province, Country, Opening Balance, Credit Limit, Payment Terms, Tax Profile, Notes.
- **Product** — Name, SKU, Barcode, Category, Brand, Unit, Purchase Price,
  Sales Price, Cost, Tax, Opening Stock, Warehouse, Min/Max Stock, Sellable,
  Purchasable, Track Inventory / Serial / Batch, Active, Image, Description.
- **Chart of Accounts** — Code, Name, Parent, Type, Normal Balance, Currency,
  Opening Balance, Allow Posting, Cost Center Required, Project Required, Notes.
- **Warehouse** — Name, Location, Manager, Type, Default.
- **Currency** — Currency, ISO Code, Exchange Rate, Symbol, Decimals.

## Post-save behavior

Handled by `useInlineCreate`:

- React Query keys invalidated → dropdown refreshes.
- Record pushed to Recent for the scope.
- Auto-selected in the originating field.
- Audit event emitted by the underlying Create RPC (unchanged).
- Notification raised by the notification center when configured.
