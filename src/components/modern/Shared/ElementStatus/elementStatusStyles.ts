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

import type { Theme } from "@mui/material";
import type { SystemStyleObject } from "@mui/system";
import { ElementChangeStatus } from "./types";

const GHOST_OPACITY = 0.45;

/**
 * The struck-through, faded label of a PendingRemovalRow. Pending rows render
 * regardless of the affordance setting: a row that has vanished from the list
 * is more confusing than one that is visibly struck out.
 */
export const pendingRemovalLabelSx: SystemStyleObject<Theme> = {
  opacity: GHOST_OPACITY,
  textDecoration: "line-through",
};

export const getElementMarkerStatusSx = (
  status: ElementChangeStatus,
): SystemStyleObject<Theme> =>
  status === "deleted" ? { opacity: GHOST_OPACITY, borderStyle: "dashed" } : {};
