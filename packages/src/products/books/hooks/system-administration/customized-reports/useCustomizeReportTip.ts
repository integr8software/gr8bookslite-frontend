import { useEffect, useState } from "react";
import { CustomizeReportTipDismissedStorageKey } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";

export function useCustomizeReportTip() {
  const [isTipVisible, setIsTipVisible] = useState(false);

  useEffect(() => {
    setIsTipVisible(window.localStorage.getItem(CustomizeReportTipDismissedStorageKey) !== "true");
  }, []);

  function dismissTip() {
    window.localStorage.setItem(CustomizeReportTipDismissedStorageKey, "true");
    setIsTipVisible(false);
  }

  return { dismissTip, isTipVisible };
}
