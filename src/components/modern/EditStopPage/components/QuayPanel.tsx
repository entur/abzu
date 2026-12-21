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

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RemoveCircleOutlineOutlinedIcon from "@mui/icons-material/RemoveCircleOutlineOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import {
  Box,
  Button,
  Divider,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { useIntl } from "react-intl";
import { StopPlaceActions } from "../../../../actions";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import AccessibilityQuayTab from "../../../EditStopPage/AccessibilityAssessment/AccessibilityQuayTab";
import { ModernFacilitiesTab } from "../facilities/ModernFacilitiesTab";
import {
  CenterMapButton,
  CopyIdButton,
  EntityTabStrip,
  ImportedId,
} from "../../Shared";
import { useQuayTabDirty } from "../hooks/useQuayTabDirty";
import {
  QUAY_BOARDING_POSITIONS_TAB,
  QUAY_GENERAL_TAB,
  QUAY_TABS,
} from "../quayTabs";
import { QuayPanelProps } from "../types";
import { BoardingPositionsTab } from "./BoardingPositionsTab";
import { KeyValuesTab } from "./KeyValuesTab";
import { StopPlaceBreadcrumb } from "./StopPlaceBreadcrumb";
import { TEXT_FIELD_MAX_LENGTH } from "../../Shared/fieldLimits";
import { getQuayTitle } from "../../Shared/quayLabels";

/**
 * Full quay editor panel.
 * Tabs mirror the legacy EditQuayAdditional structure:
 *   General | Accessibility | Facilities | Boarding Positions
 *
 * AccessibilityQuayTab is reused from the legacy
 * codebase — they are already Redux-connected and accept quay + index + disabled.
 */
export const QuayPanel: React.FC<QuayPanelProps> = ({
  quayIndex,
  stopPlace,
  canEdit,
  onBack,
  onRemove,
  onPublicCodeChange,
  onPrivateCodeChange,
  onDescriptionChange,
}) => {
  const { formatMessage } = useIntl();
  const dispatch = useAppDispatch();

  const [activeTab, setActiveTab] = useState(QUAY_GENERAL_TAB);
  const isTabDirty = useQuayTabDirty(quayIndex);
  const tabs = QUAY_TABS.map((tab) => ({
    ...tab,
    dirty: isTabDirty(tab.dirtyKeys),
  }));

  const focusedBoardingPosition = useAppSelector(
    (state) =>
      (state as any).mapUtils?.focusedBoardingPositionElement as
        { index: number; quayIndex: number } | undefined,
  );

  // Reset to the General tab whenever the panel switches to a different quay,
  // so a tab left open on the previous quay doesn't carry over.
  useLayoutEffect(() => {
    setActiveTab(QUAY_GENERAL_TAB);
  }, [quayIndex]);

  /* Keep map focus on the quay this panel is showing. `addElementToStop` reads
   * `mapUtils.focusedElement` to decide which quay a new boarding position
   * attaches to, and the map's add button only offers boarding positions while a
   * quay is focused. The boarding-positions tab used to assert this itself, just
   * before adding; asserting it here means the guarantee survives that button's
   * removal and holds for anything else in the panel that depends on focus. */
  useEffect(() => {
    dispatch(StopPlaceActions.setElementFocus(quayIndex, "quay"));
  }, [dispatch, quayIndex]);

  // Switch to boarding positions tab when a boarding position marker is clicked.
  // Runs after the reset above, so it wins when both fire in the same commit
  // (e.g. clicking a boarding position that belongs to a different quay).
  useEffect(() => {
    if (
      focusedBoardingPosition &&
      focusedBoardingPosition.quayIndex === quayIndex &&
      focusedBoardingPosition.index >= 0
    ) {
      setActiveTab(QUAY_BOARDING_POSITIONS_TAB);
    }
  }, [focusedBoardingPosition, quayIndex]);

  const quay = stopPlace.quays?.[quayIndex];
  if (!quay) return null;

  const displayCode = getQuayTitle(quay, quayIndex, formatMessage);

  const privateCodeValue =
    typeof quay.privateCode === "object"
      ? quay.privateCode?.value || ""
      : quay.privateCode || "";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <StopPlaceBreadcrumb stopPlace={stopPlace} />

      <Divider />

      {/* ── Quay header ── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          px: 1,
          py: 0.5,
          minHeight: 48,
          gap: 0.5,
          flexShrink: 0,
        }}
      >
        <Tooltip title={formatMessage({ id: "back" })}>
          <IconButton size="small" onClick={onBack}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <LocationOnIcon sx={{ fontSize: "1.3rem", flexShrink: 0 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }} noWrap>
            {displayCode}
          </Typography>
          {quay.id && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.25,
                mt: -0.25,
              }}
            >
              <Typography
                variant="caption"
                noWrap
                sx={{ color: "text.secondary" }}
              >
                {quay.id}
              </Typography>
              <CopyIdButton idToCopy={quay.id} size="small" />
            </Box>
          )}
        </Box>
        <CenterMapButton
          location={
            quay.location
              ? ([quay.location[0], quay.location[1]] as [number, number])
              : stopPlace.location
          }
        />
      </Box>

      <Divider />

      {/* ── Tabs ── */}
      <Box sx={{ flexShrink: 0, bgcolor: "background.default" }}>
        <EntityTabStrip
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </Box>

      <Divider />

      {/* ── Tab content (scrollable) ── */}
      <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        {/* Tab 0 — General */}
        {activeTab === 0 && (
          <Box
            sx={{
              px: 2,
              py: 1.5,
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                label={formatMessage({ id: "publicCode" })}
                value={quay.publicCode || ""}
                onChange={(e) => onPublicCodeChange(quayIndex, e.target.value)}
                disabled={!canEdit}
                slotProps={{ htmlInput: { maxLength: TEXT_FIELD_MAX_LENGTH } }}
                size="small"
                sx={{ flex: 1 }}
              />
              <TextField
                label={formatMessage({ id: "privateCode" })}
                value={privateCodeValue}
                onChange={(e) => onPrivateCodeChange(quayIndex, e.target.value)}
                disabled={!canEdit}
                slotProps={{ htmlInput: { maxLength: TEXT_FIELD_MAX_LENGTH } }}
                size="small"
                sx={{ flex: 1 }}
              />
            </Box>

            <TextField
              label={formatMessage({ id: "description" })}
              value={quay.description || ""}
              onChange={(e) => onDescriptionChange(quayIndex, e.target.value)}
              disabled={!canEdit}
              size="small"
              fullWidth
            />

            {/* Set with the handle on the map; shown here read-only (F-23). */}
            <Box>
              <Typography variant="body2">
                {formatMessage({ id: "compass_bearing" })}:{" "}
                {quay.compassBearing != null
                  ? `${quay.compassBearing}°`
                  : formatMessage({ id: "compass_bearing_not_set" })}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {formatMessage({ id: "compass_bearing_map_hint" })}
              </Typography>
            </Box>

            {quay.importedId && quay.importedId.length > 0 && (
              <ImportedId
                text={formatMessage({ id: "importedId" })}
                id={quay.importedId}
                showCopyButtons
              />
            )}
          </Box>
        )}

        {/* Tab 1 — Accessibility (reuses legacy Redux-connected component) */}
        {activeTab === 1 && (
          <AccessibilityQuayTab
            quay={quay as any}
            index={quayIndex}
            disabled={!canEdit}
          />
        )}

        {/* Tab 2 — Facilities (classic rows; modern shelter and waiting room, F-25) */}
        {activeTab === 2 && (
          <ModernFacilitiesTab
            entity={quay as any}
            entityType="quay"
            index={quayIndex}
            disabled={!canEdit}
          />
        )}

        {/* Tab 3 — Boarding Positions */}
        {activeTab === 3 && (
          <BoardingPositionsTab
            quay={quay}
            quayIndex={quayIndex}
            canEdit={canEdit}
          />
        )}

        {/* Tab 4 — Key Values */}
        {activeTab === 4 && (
          <KeyValuesTab
            keyValues={quay.keyValues || []}
            disabled={!canEdit}
            origin={{ type: "quay", index: quayIndex }}
          />
        )}
      </Box>

      {/* Footer, only with something in it: an empty one left a blank band
          on read-only views (older version, F-96). */}
      {canEdit && (
        <>
          <Divider />
          <Box
            sx={{
              display: "flex",
              gap: 1,
              px: 2,
              py: 1.5,
              bgcolor: "background.paper",
              flexShrink: 0,
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="outlined"
              size="small"
              startIcon={<RemoveCircleOutlineOutlinedIcon />}
              onClick={() => onRemove(quayIndex)}
            >
              {formatMessage({ id: "remove_quay" })}
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};
