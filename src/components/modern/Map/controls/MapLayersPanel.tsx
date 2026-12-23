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

import { ListSubheader, MenuList } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { UserActions } from "../../../../actions";
import { useAppDispatch } from "../../../../store/hooks";
import { useTileLayers } from "../hooks/useTileLayers";
import { SettingMenuItem } from "../../Shared/SettingMenuItem";

const SUBHEADER_FONT_SIZE = "0.75rem";
const SUBHEADER_LINE_HEIGHT = "32px";

const toggleName = (names: string[], name: string): string[] =>
  names.includes(name)
    ? names.filter((existing) => existing !== name)
    : [...names, name];

const SectionHeader = ({ label }: { label: string }) => (
  <ListSubheader
    disableSticky
    sx={{
      px: 1.5,
      fontSize: SUBHEADER_FONT_SIZE,
      lineHeight: SUBHEADER_LINE_HEIGHT,
      color: "text.secondary",
      backgroundColor: "transparent",
    }}
  >
    {label}
  </ListSubheader>
);

export const MapLayersPanel: React.FC = () => {
  const { formatMessage } = useIntl();
  const dispatch = useAppDispatch();
  const { baseLayers, overlays, activeBaseLayer, activeOverlayNames } =
    useTileLayers();
  const hasOverlays = overlays.length > 0;

  const handleBaseLayerChange = (layerName: string) => {
    dispatch(UserActions.changeActiveBaselayer(layerName));
  };

  const handleOverlayToggle = (overlayName: string) => {
    dispatch(
      UserActions.changeActiveOverlays(
        toggleName(activeOverlayNames, overlayName),
      ),
    );
  };

  return (
    <MenuList sx={{ p: 0 }}>
      {hasOverlays && (
        <SectionHeader label={formatMessage({ id: "map_base_layers" })} />
      )}
      {/* Only one base map can be active: radio rows, not checkboxes (F-27). */}
      {baseLayers.map((layer) => (
        <SettingMenuItem
          key={layer.name}
          label={layer.name}
          variant="radio"
          checked={layer.name === activeBaseLayer.name}
          onClick={() => handleBaseLayerChange(layer.name)}
        />
      ))}
      {hasOverlays && (
        <SectionHeader label={formatMessage({ id: "map_overlays" })} />
      )}
      {overlays.map((overlay) => (
        <SettingMenuItem
          key={overlay.name}
          label={overlay.name}
          checked={activeOverlayNames.includes(overlay.name)}
          onClick={() => handleOverlayToggle(overlay.name)}
        />
      ))}
    </MenuList>
  );
};
