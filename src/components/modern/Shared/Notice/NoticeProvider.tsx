/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 the European Commission - subsequent versions of the EUPL (the "Licence");
 You may not use this work except in compliance with the Licence.
 You may obtain a copy of the Licence at:

  https://joinup.ec.europa.eu/software/page/eupl

 Unless required by applicable law or agreed to in writing, software
 distributed under the Licence is distributed on an "AS IS" basis,
 WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 See the Licence for the specific language governing permissions and
 limitations under the Licence. */

import { Alert, Snackbar } from "@mui/material";
import { ReactNode, useCallback, useState } from "react";
import { useIntl } from "react-intl";
import { Notice, NoticeContext, ShowNotice } from "./NoticeContext";

const NOTICE_DURATION_MS = 5000;
const DEFAULT_SEVERITY = "info";

interface ShownNotice extends Notice {
  /** Restarts the timer when the same message is shown again. */
  key: number;
}

interface NoticeProviderProps {
  children: ReactNode;
}

/**
 * The one feedback channel for the modern UI (C2): a success after a
 * committed write, a refused map gesture, or an error that happened outside
 * any dialog. Errors from a dialog's own action stay in the dialog. It
 * replaces the legacy snackbar, which only knew "saved" and "failed".
 */
export const NoticeProvider = ({ children }: NoticeProviderProps) => {
  const { formatMessage } = useIntl();
  const [notice, setNotice] = useState<ShownNotice | null>(null);

  const showNotice = useCallback<ShowNotice>(
    (next) => setNotice({ ...next, key: Date.now() }),
    [],
  );
  const handleClose = (_event?: unknown, reason?: string) => {
    // A click elsewhere is often the click that caused the notice.
    if (reason === "clickaway") return;
    setNotice(null);
  };

  return (
    <NoticeContext.Provider value={showNotice}>
      {children}
      <Snackbar
        key={notice?.key}
        open={!!notice}
        autoHideDuration={NOTICE_DURATION_MS}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={notice?.severity ?? DEFAULT_SEVERITY}
          variant="filled"
          onClose={handleClose}
        >
          {notice ? formatMessage({ id: notice.messageId }, notice.values) : ""}
        </Alert>
      </Snackbar>
    </NoticeContext.Provider>
  );
};
