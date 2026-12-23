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

import { UserActions } from "../../../../actions";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { MapModeHint } from "./MapModeHint";

/**
 * The hint while merging a quay (W4): the map shows which mode it is in,
 * and × or Esc cancels, as when placing an element. It used to show only
 * inside the quay popup.
 */
export const MergingQuayHint = () => {
  const dispatch = useAppDispatch();
  const isMerging = useAppSelector(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (state) => !!(state as any).mapUtils?.mergingQuay?.isMerging,
  );
  if (!isMerging) return null;
  return (
    <MapModeHint
      labelKey="merge_quays_confirm"
      messageKey="map_merging_quay_hint"
      onCancel={() => dispatch(UserActions.cancelMergingQuayFrom())}
    />
  );
};
