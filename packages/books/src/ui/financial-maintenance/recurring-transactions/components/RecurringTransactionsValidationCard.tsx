import { ShieldCheck } from "lucide-react";

interface RecurringTransactionsValidationCardProps {
  notifyPreparer: boolean;
  setNotifyPreparer: (val: boolean) => void;
  routeForApproval: boolean;
  setRouteForApproval: (val: boolean) => void;
  preventDuplicates: boolean;
  setPreventDuplicates: (val: boolean) => void;
  sendAlertOnFailure: boolean;
  setSendAlertOnFailure: (val: boolean) => void;
}

export function RecurringTransactionsValidationCard({
  notifyPreparer,
  setNotifyPreparer,
  routeForApproval,
  setRouteForApproval,
  preventDuplicates,
  setPreventDuplicates,
  sendAlertOnFailure,
  setSendAlertOnFailure,
}: RecurringTransactionsValidationCardProps) {
  return (
    <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
        <ShieldCheck className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-bold text-darknavy">Validation & Notifications</h2>
      </div>
      <p className="mt-2 text-xs text-darknavy/60">
        Set validation rules and notification preferences.
      </p>

      <div className="mt-4 flex flex-col gap-4 text-xs">
        {/* Checkbox 1 */}
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={notifyPreparer}
            onChange={(e) => setNotifyPreparer(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
          />
          <div>
            <span className="font-bold text-darknavy">Notify preparer when generated</span>
            <p className="text-[11px] text-darknavy/60 mt-0.5">
              Send a notification to the template creator when a transaction is generated.
            </p>
          </div>
        </label>

        {/* Checkbox 2 */}
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={routeForApproval}
            onChange={(e) => setRouteForApproval(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
          />
          <div>
            <span className="font-bold text-darknavy">Route for approval automatically</span>
            <p className="text-[11px] text-darknavy/60 mt-0.5">
              Generated transactions will be routed to the defined approvers.
            </p>
          </div>
        </label>

        {/* Checkbox 3 */}
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={preventDuplicates}
            onChange={(e) => setPreventDuplicates(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
          />
          <div>
            <span className="font-bold text-darknavy">Prevent duplicate generation</span>
            <p className="text-[11px] text-darknavy/60 mt-0.5">
              System will check for existing transaction before generating.
            </p>
          </div>
        </label>

        {/* Checkbox 4 */}
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={sendAlertOnFailure}
            onChange={(e) => setSendAlertOnFailure(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
          />
          <div>
            <span className="font-bold text-darknavy">Send alert on failed run</span>
            <p className="text-[11px] text-darknavy/60 mt-0.5">
              Notify designated users when a scheduled run fails.
            </p>
          </div>
        </label>
      </div>
    </div>
  );
}
