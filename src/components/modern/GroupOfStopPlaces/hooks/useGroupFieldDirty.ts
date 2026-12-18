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

import { useAppSelector } from "../../../../store/hooks";
import { useElementStatusEnabled } from "../../Shared/ElementStatus";

interface GroupFields {
  name?: string | null;
  description?: string | null;
  purposeOfGrouping?: { id?: string } | null;
}

export interface GroupFieldDirty {
  name: boolean;
  description: boolean;
  purposeOfGrouping: boolean;
}

/** Empty and absent text are the same value: clearing a field is no edit. */
const textOf = (value?: string | null): string => value ?? "";

/**
 * Which group fields differ from the saved group, honouring the
 * element-status setting, as the stop place and multimodal fields do (F-38).
 */
export const useGroupFieldDirty = (): GroupFieldDirty => {
  const isStatusEnabled = useElementStatusEnabled();
  const current = useAppSelector(
    (state) => (state as any).stopPlacesGroup?.current as GroupFields | null,
  );
  const saved = useAppSelector(
    (state) => (state as any).stopPlacesGroup?.original as GroupFields | null,
  );

  return {
    name: isStatusEnabled && textOf(current?.name) !== textOf(saved?.name),
    description:
      isStatusEnabled &&
      textOf(current?.description) !== textOf(saved?.description),
    purposeOfGrouping:
      isStatusEnabled &&
      current?.purposeOfGrouping?.id !== saved?.purposeOfGrouping?.id,
  };
};
