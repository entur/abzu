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

import HistoryIcon from "@mui/icons-material/History";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Box, Button, Typography } from "@mui/material";
import { useIntl } from "react-intl";
import { getStopPlaceWithAll } from "../../../../actions/TiamatActions.modern";
import { useAppDispatch } from "../../../../store/hooks";
import { useConfirmLeave } from "../UnsavedChangesGuard";
import { useIsViewingOlderVersion } from "./hooks/useIsViewingOlderVersion";

interface StopStatusBannerProps {
  stopPlace: { id?: string | null; hasExpired?: boolean };
}

const bannerSx = {
  display: "flex",
  alignItems: "center",
  gap: 0.75,
  px: 1.5,
  py: 0.5,
} as const;

/**
 * Header banner for a stop that isn't the live, active version: either an
 * older version picked from the history (with a way back), or an expired
 * stop. An older version is never reported as expired (F-42). Parkings and
 * group memberships aren't versioned with the stop, so the older-version
 * banner says they show today's state (F-113).
 */
export const StopStatusBanner = ({ stopPlace }: StopStatusBannerProps) => {
  const { formatMessage } = useIntl();
  const dispatch = useAppDispatch();
  const confirmLeave = useConfirmLeave();
  const isViewingOlderVersion = useIsViewingOlderVersion();

  /* Replaces the draft, so it asks first like opening another stop (WB3).
     A failed load keeps the older version on screen. */
  const goToCurrentVersion = (stopPlaceId: string) =>
    confirmLeave(() => {
      dispatch(getStopPlaceWithAll(stopPlaceId)).catch(() => undefined);
    });

  if (isViewingOlderVersion) {
    return (
      <Box
        sx={{ ...bannerSx, bgcolor: "info.main", color: "info.contrastText" }}
      >
        <HistoryIcon sx={{ fontSize: "1rem", color: "inherit" }} />
        <Box sx={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <Typography
            variant="caption"
            sx={{ color: "inherit", fontWeight: 500 }}
          >
            {formatMessage({ id: "viewing_older_version" })}
          </Typography>
          <Typography variant="caption" sx={{ color: "inherit" }}>
            {formatMessage({ id: "viewing_older_version_live_data" })}
          </Typography>
        </Box>
        {stopPlace.id && (
          <Button
            size="small"
            color="inherit"
            onClick={() => goToCurrentVersion(stopPlace.id!)}
          >
            {formatMessage({ id: "go_to_current_version" })}
          </Button>
        )}
      </Box>
    );
  }

  if (!stopPlace.hasExpired) return null;

  return (
    <Box
      sx={{
        ...bannerSx,
        bgcolor: "warning.main",
        color: "warning.contrastText",
      }}
    >
      <WarningAmberIcon sx={{ fontSize: "1rem", color: "inherit" }} />
      <Typography variant="caption" sx={{ color: "inherit", fontWeight: 500 }}>
        {formatMessage({ id: "stop_has_expired_last_version" })}
      </Typography>
    </Box>
  );
};
