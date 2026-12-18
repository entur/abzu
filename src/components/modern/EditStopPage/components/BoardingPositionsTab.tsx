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

import { Box, Chip, Divider, Typography } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { StopPlaceActions } from "../../../../actions";
import { restoreRemovedElement } from "../../../../actions/RestoreActions.modern";
import { useAppDispatch } from "../../../../store/hooks";
import {
  findRemovedElements,
  isSameId,
  PendingRemovalRow,
} from "../../Shared/ElementStatus";
import { useSavedQuay } from "../hooks/useSavedQuay";
import { Quay } from "../types";
import { BoardingPositionId, BoardingPositionRow } from "./BoardingPositionRow";

/** Shown for a removed boarding position that had no public code. */
const MISSING_PUBLIC_CODE = "–";

interface BoardingPositionsTabProps {
  quay: Quay;
  quayIndex: number;
  canEdit: boolean;
}

/**
 * Boarding positions list for a single quay. A removed saved boarding
 * position stays listed as a pending row with Restore until Save (W3).
 */
export const BoardingPositionsTab: React.FC<BoardingPositionsTabProps> = ({
  quay,
  quayIndex,
  canEdit,
}) => {
  const { formatMessage } = useIntl();
  const dispatch = useAppDispatch();
  const savedQuay = useSavedQuay(quay.id);

  const boardingPositions = quay.boardingPositions ?? [];
  const removedBoardingPositions = findRemovedElements(
    boardingPositions,
    savedQuay?.boardingPositions,
    isSameId,
  );
  const isEmpty =
    boardingPositions.length === 0 && removedBoardingPositions.length === 0;

  const restore = (id?: string) => {
    if (!id || !quay.id) return;
    dispatch(
      restoreRemovedElement({ kind: "boardingPosition", quayId: quay.id, id }),
    );
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          py: 1,
          bgcolor: "background.default",
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: "text.secondary", flex: 1, fontWeight: 600 }}
        >
          {formatMessage({ id: "boarding_positions_tab_label" })}
        </Typography>
        <Chip label={boardingPositions.length} size="small" />
      </Box>
      <Divider />

      {isEmpty && (
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {formatMessage({ id: "no_boarding_positions" })}
          </Typography>
        </Box>
      )}

      {boardingPositions.map((boardingPosition, index) => (
        <BoardingPositionRow
          key={boardingPosition.id || `bp-${index}`}
          boardingPosition={boardingPosition}
          canEdit={canEdit}
          onPublicCodeChange={(publicCode) =>
            dispatch(
              StopPlaceActions.changeBoardingPositionPublicCode(
                index,
                quayIndex,
                publicCode,
              ),
            )
          }
          onRemove={() =>
            dispatch(
              StopPlaceActions.removeBoardingPositionElement(index, quayIndex),
            )
          }
        />
      ))}

      {removedBoardingPositions.map(({ element }) => (
        <PendingRemovalRow
          key={element.id}
          onRestore={canEdit ? () => restore(element.id) : undefined}
        >
          <Typography variant="body2">
            {`${formatMessage({ id: "publicCode" })}: ${element.publicCode || MISSING_PUBLIC_CODE}`}
          </Typography>
          <BoardingPositionId id={element.id} />
        </PendingRemovalRow>
      ))}
    </Box>
  );
};
