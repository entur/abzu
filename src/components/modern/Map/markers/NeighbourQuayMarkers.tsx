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

import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import { Box, Button, Tooltip } from "@mui/material";
import { useState } from "react";
import { useIntl } from "react-intl";
import { DisabledReasonTooltip } from "../../Shared/DisabledReasonTooltip";
import { useSaveOrDiscardFirst } from "../../Shared/UnsavedChangesGuard";
import { Marker } from "react-map-gl/maplibre";
import { UserActions } from "../../../../actions";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { getQuayTitle } from "../../Shared/quayLabels";
import { useCanEditOnMap } from "../hooks/useCanEditOnMap";
import { useMapCurrentStop } from "../hooks/useMapCurrentStop";
import { useMarkerScale } from "../hooks/useMarkerScale";
import { MarkerPopup } from "./MarkerPopup";
import { QuayMarkerLabel } from "./QuayMarkerLabel";
import type { NeighbourStop } from "./types";
import { canMoveQuayToCurrent } from "./utils/canMoveQuayToCurrent";
import { fitQuayLabel } from "./utils/quayLabelFit";

const NEIGHBOUR_QUAY_SIZE = 28;
const LABEL_FONT_REM = 0.7;

interface NeighbourQuay {
  id: string;
  location?: [number, number];
  publicCode?: string | null;
  privateCode?: string | null;
}

interface NeighbourQuayMarkerProps {
  quay: NeighbourQuay;
  stopPlaceId: string;
  canMoveToCurrent: boolean;
}

/**
 * A quay of a neighbour stop, shown on request ("Vis quayer"). Outlined in the
 * quay colour, like neighbour stops are outlined in theirs, so it reads as
 * "not part of the stop being edited". Its only action moves it to the
 * open stop through the existing move-quay dialog (F-46).
 */
const NeighbourQuayMarker = ({
  quay,
  stopPlaceId,
  canMoveToCurrent,
}: NeighbourQuayMarkerProps) => {
  const { formatMessage } = useIntl();
  /* Merging or moving reloads the stop and would drop unsaved edits (W2). */
  const saveOrDiscardFirst = useSaveOrDiscardFirst();
  const dispatch = useAppDispatch();
  const scale = useMarkerScale();
  const [popupAnchor, setPopupAnchor] = useState<HTMLElement | null>(null);

  if (!quay.location) return null;
  const [lat, lng] = quay.location;
  const label = quay.publicCode ?? "";

  const handleMoveToCurrent = () => {
    setPopupAnchor(null);
    dispatch(
      UserActions.moveQuay({
        id: quay.id,
        publicCode: quay.publicCode,
        privateCode: quay.privateCode,
        stopPlaceId,
      }),
    );
  };

  return (
    <>
      <Marker longitude={lng} latitude={lat} anchor="center">
        <Tooltip
          title={!popupAnchor && fitQuayLabel(label).isTruncated ? label : ""}
          placement="top"
          arrow
          disableInteractive
        >
          <Box
            onClick={(event) => setPopupAnchor(event.currentTarget)}
            sx={{
              width: Math.round(NEIGHBOUR_QUAY_SIZE * scale),
              height: Math.round(NEIGHBOUR_QUAY_SIZE * scale),
              borderRadius: "50%",
              bgcolor: "background.paper",
              border: "3px solid",
              borderColor: "warning.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 4px rgba(0,0,0,0.35)",
              "&:hover": { transform: "scale(1.2)" },
            }}
          >
            <QuayMarkerLabel
              label={label}
              baseFontRem={LABEL_FONT_REM}
              scale={scale}
              color="warning.main"
            />
          </Box>
        </Tooltip>
      </Marker>
      <MarkerPopup
        anchorEl={popupAnchor}
        onClose={() => setPopupAnchor(null)}
        title={getQuayTitle(quay, 0, formatMessage)}
        id={quay.id}
        lat={lat}
        lng={lng}
        minWidth={200}
      >
        {canMoveToCurrent && (
          <DisabledReasonTooltip reason={saveOrDiscardFirst} fullWidth>
            <Button
              size="small"
              variant="outlined"
              startIcon={<DriveFileMoveIcon />}
              onClick={handleMoveToCurrent}
              disabled={!!saveOrDiscardFirst}
              fullWidth
              sx={{ mt: 1 }}
            >
              {formatMessage({ id: "move_quay_to_current" })}
            </Button>
          </DisabledReasonTooltip>
        )}
      </MarkerPopup>
    </>
  );
};

/** All neighbour quays the user chose to show, while a stop is being edited. */
export const NeighbourQuayMarkers = () => {
  const current = useMapCurrentStop();
  const canEditCurrent = useCanEditOnMap(current);
  const neighbourStops = useAppSelector(
    (state) =>
      ((state.stopPlace as any).neighbourStops ?? []) as NeighbourStop[],
  );
  const quaysByStop = useAppSelector(
    (state) =>
      ((state.stopPlace as any).neighbourStopQuays ?? {}) as Record<
        string,
        NeighbourQuay[] | null
      >,
  );

  if (!current?.id) return null;

  const findSourceStop = (stopPlaceId: string) =>
    neighbourStops.find((stop) => stop.id === stopPlaceId);

  return (
    <>
      {Object.entries(quaysByStop).flatMap(([stopPlaceId, quays]) =>
        (quays ?? [])
          .filter((quay) => quay.id)
          .map((quay) => (
            <NeighbourQuayMarker
              key={quay.id}
              quay={quay}
              stopPlaceId={stopPlaceId}
              canMoveToCurrent={canMoveQuayToCurrent(
                current,
                canEditCurrent,
                findSourceStop(stopPlaceId),
              )}
            />
          )),
      )}
    </>
  );
};
