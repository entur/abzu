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

import { useCallback } from "react";
import { useNotice } from "../../Shared/Notice";

/** Explains a refused map gesture, e.g. a move outside the user's area. */
export type ShowMapNotice = (messageId: string) => void;

/** A warning notice on the map; the shared notice channel underneath. */
export const useMapNotice = (): ShowMapNotice => {
  const showNotice = useNotice();
  return useCallback(
    (messageId: string) => showNotice({ messageId, severity: "warning" }),
    [showNotice],
  );
};
