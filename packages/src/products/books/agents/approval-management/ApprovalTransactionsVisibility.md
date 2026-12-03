# Approval Transactions visibility

The backend inbox response controls approval visibility. Ordinary users receive pending records only when `canUpdateStatus` is true for them. Amount and level-based routes are sequential, so configured earlier stages must approve first. Default routes using non-level setups retain non-sequential eligibility. The backend also limits completed inbox history to records where that user made a decision.

`canMonitorAll` is true for active company admins and super admins. Their All Transactions view includes company pending and completed records; action buttons still use each record's `canUpdateStatus`. There is no separate auditor role in the current access model.

The mobile second tab says **My History** for ordinary users and **All Transactions** for monitors. The desktop table uses the same backend-scoped inbox data. Personal notifications use `GET /transactions`, which returns only currently actionable pending records.

Keep this scoping on the server. Frontend filters and hidden tabs are presentation only and must not be used as the authorization boundary.
