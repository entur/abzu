/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

import { useAppSelector } from "../../../../store/hooks";
import { Quay } from "../types";

/**
 * The saved copy of a quay, matched by id; undefined for a new quay. Lists
 * inside a quay diff against it to show staged removals (W3).
 */
export const useSavedQuay = (quayId: string | undefined): Quay | undefined =>
  useAppSelector((state) =>
    quayId
      ? (
          (state.stopPlace as any).originalCurrent?.quays as Quay[] | undefined
        )?.find((quay) => quay.id === quayId)
      : undefined,
  );
