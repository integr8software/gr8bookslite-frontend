# PR and PO AI Chat Behavior

## Implemented behavior

- A direct message asking to prepare a PR or PO can start the guided draft. The chat recognizes comma- or semicolon-separated item names and common numeric quantity forms such as `3 pens` or `pens x 3`.
- The assistant checks active purchasable catalog items one request at a time. It asks for a quantity when the message does not include one and never guesses a unit price.
- When a requested item is missing, the user can enter its name, item type, active purchasing category, unit of measure, and a manual item code when required. **Save item and add to draft** creates the catalog record through the existing Item Management API, which enforces server permissions. The new item is then selected for the current draft.
- When a Vendor or DV Party is missing, the chat can collect the minimum identity fields and save it through the existing Party Management API. Party creation is hidden behind the Party Management create permission. The newly created Party is selected for the draft.
- Preparing a PR, PO, APV, or DV still only prefills the existing transaction form; the assistant does not save transaction documents. APVs copied from a PO inherit that PO's Vendor and line details.

## Limits

- Natural-language item extraction is intentionally limited to simple list and quantity patterns. The user confirms catalog matches and supplies any missing quantities.
- Inline item registration requires an active category with the Purchasable Item behavior and an active unit of measure. More complete product setup remains available in Item Management.
- Inline Party registration currently supports Vendor and Customer party types. Employee and Member setup stays in Party Management because it has additional required accounting and personal fields.
