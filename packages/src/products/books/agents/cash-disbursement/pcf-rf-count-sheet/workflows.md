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
