# PCF/RF Count Sheet workflow

```mermaid
flowchart TD
 A[New PCF/RF Count Sheet: choose Petty Cash or Revolving Fund] --> B[Custodian defaults to logged-in user's employee party]
 B --> C[Enter whole-number quantities per denomination]
 B --> D[Server pulls unreleased DV checks and outstanding PCVs/RFs for the custodian]
 C --> E{Save As Draft or Save}
 D --> E
 E -->|Draft| F[Temporary number; lists re-pulled on each save]
 E -->|Submit| G[Final number; lists frozen]
 H[DV: Release Check] -.removes check from future pulls.-> D
 I[PCV/RF included in a valid replenishment] -.removes voucher from future pulls.-> D
```

## AI Assistant entry (2026-12-15)

The AI Assistant has its own **PCF/RF Count Sheet** choice, `pcf_rf_count_sheet` in `packages/src/shared/hooks/ai-assistant/useAiAssistantChat.ts`. This is separate from the count step of the Petty Cash and Revolving Fund processes, which still opens the form directly.

1. Choose a fund type: Petty Cash or Revolving Fund.
2. Choose the fund. The list includes active, suspended and for-closure funds of the active branch.
3. The chat lists the fund's sheets that need action and opens the one chosen:
   - drafts to finish;
   - sheets waiting for approval;
   - disapproved sheets to correct;
   - approved sheets whose shortage or overage is unsettled or partly settled.
   Drafts and disapproved sheets open on the edit page; the others open on the view page. The count sheet list has no fund filter, so the latest 100 sheets per status are filtered by `fundId` on the client.
4. **New count** appears only for users who can create PRCS records. It asks for the purpose:
   - a closing fund (`FOR_CLOSURE`) is counted for Closure only: the chat says closure is in progress, the button reads **Final closure count**, and this step is skipped;
   - other funds offer Regular, Surprise and Turnover, matching the server rule.
5. A Turnover count asks for the incoming custodian: an active employee who is not the fund's custodian. The picker leaves out the current custodian.
6. After the review, the add page opens with `fundType`, `fundId`, `countPurpose` and, for a Turnover, `incomingCustodianPartyId`. The form applies these once. If the employee can no longer be chosen, the form shows a toast.

The helpers are in `packages/src/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetAssistantData.ts`, with a test beside them.
