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

import { Box, Drawer, Slide, useMediaQuery, useTheme } from "@mui/material";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useIntl } from "react-intl";
import { StopPlaceActions } from "../../../actions";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { MinimizedBar } from "../Shared";
import { useDrawerOpen } from "../Shared/hooks/useDrawerOpen";
import { useDrawerWidth } from "../Shared/hooks/useDrawerWidth";
import {
  NewStopWizard,
  ParkingPanel,
  QuayPanel,
  StopPlaceActionBar,
  StopPlaceDialogs,
  StopPlaceHeader,
  StopPlaceTabStrip,
  StopPlaceView,
} from "./components";
import { useEditStopPage } from "./hooks/useEditStopPage";
import { DEFAULT_STOP_PLACE_TAB } from "./stopPlaceTabs";
import { EditStopPageProps, OpenLists, ReturnTarget } from "./types";
import { appChromeTop, belowAppChromeHeight } from "../Header/headerMetrics";
import { getModalityAllowance } from "../Shared/StopNameAndType";
import { StopStatusBanner } from "../Shared/StopStatus";

/** The tab that renders the quay and parking lists. */
const LISTS_TAB = 0;
const ALL_LISTS_CLOSED: OpenLists = { quays: false, parking: false };

type View =
  | { type: "stopPlace" }
  | { type: "quay"; index: number }
  | { type: "parking"; index: number };

/**
 * Modern stop place editor shell.
 * Owns drawer open/close state, view routing (stop / quay / parking), and responsive layout.
 * Content is delegated to StopPlaceView, QuayPanel, and ParkingPanel.
 */
export const EditStopPage: React.FC<EditStopPageProps> = ({
  open: controlledOpen,
}) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { formatMessage } = useIntl();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { isDrawerOpen: internalOpen, setDrawerOpen } = useDrawerOpen();
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const isOpenRef = useRef(isOpen);
  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);
  const [view, setView] = useState<View>({ type: "stopPlace" });
  /* Owned here rather than in StopPlaceView so a collapsed shortcut can select a
   * tab and expand the panel in one action. */
  const [activeTab, setActiveTab] = useState(DEFAULT_STOP_PLACE_TAB);
  /* Owned here too: StopPlaceView unmounts while a quay or parking panel shows,
   * so state held in the lists would reset to closed on every Back. */
  const [openLists, setOpenLists] = useState<OpenLists>(ALL_LISTS_CLOSED);
  const [returnTarget, setReturnTarget] = useState<ReturnTarget | null>(null);
  const [wizardConfirmed, setWizardConfirmed] = useState(false);

  const focusedElement = useAppSelector(
    (state) =>
      (state as any).mapUtils?.focusedElement as
        { type: string; index: number } | undefined,
  );
  const focusedBoardingPosition = useAppSelector(
    (state) =>
      (state as any).mapUtils?.focusedBoardingPositionElement as
        { index: number; quayIndex: number } | undefined,
  );

  // Navigate drawer when a map marker is focused.
  // Only changes view when the drawer is already open — never force-opens from a map click.
  // useLayoutEffect (not useEffect) so the panel swap commits in the same paint as the
  // marker/popup's own focus animation, instead of one paint cycle later.
  useLayoutEffect(() => {
    if (!focusedElement) return;
    const { type, index } = focusedElement;
    if (index < 0) {
      setView({ type: "stopPlace" });
      return;
    }
    if (!isOpenRef.current) return;
    if (type === "quay") {
      setView({ type: "quay", index });
    } else if (type === "parkAndRide" || type === "bikeParking") {
      setView({ type: "parking", index });
    }
  }, [focusedElement]);

  // Navigate to quay panel when a boarding position is focused.
  // Same rule: only navigate if the drawer is open. Same useLayoutEffect reasoning as above.
  useLayoutEffect(() => {
    if (!focusedBoardingPosition || focusedBoardingPosition.quayIndex < 0)
      return;
    if (!isOpenRef.current) return;
    setView({ type: "quay", index: focusedBoardingPosition.quayIndex });
  }, [focusedBoardingPosition]);

  const handleToggle = () => {
    const next = !internalOpen;
    setDrawerOpen(next);
  };

  /**
   * A collapsed-bar shortcut: select the tab, leave any quay/parking sub-panel,
   * and expand. Editing then happens in the panel with its save button visible,
   * instead of in a dialog floating over a collapsed bar.
   */
  const handleOpenTab = useCallback((tabIndex: number) => {
    setReturnTarget(null);
    setActiveTab(tabIndex);
    /* Keep the same object when already on the stop place view, so re-selecting
       the current tab doesn't trigger a pointless re-render. */
    setView((current) =>
      current.type === "stopPlace" ? current : { type: "stopPlace" },
    );
    if (isOpenRef.current) return;
    setDrawerOpen(true);
  }, []);

  const handleBackToStopPlace = useCallback(() => {
    // Clear the focused quay so its map highlight and boarding-position markers
    // don't linger while the stop panel is shown.
    dispatch(StopPlaceActions.setElementFocus(-1, "quay"));
    setView({ type: "stopPlace" });
  }, [dispatch]);

  /**
   * The back arrow of a quay or parking panel. It opens the list of the element
   * and, when the lists are on screen, scrolls the element's row into view.
   * Delete and Discard use handleBackToStopPlace: they remove an element, so an
   * index taken before the removal could point at a different row.
   */
  const handleBackFromElement = useCallback(
    (target: ReturnTarget) => {
      handleBackToStopPlace();
      setOpenLists((current) => ({
        ...current,
        [target.type === "quay" ? "quays" : "parking"]: true,
      }));
      setReturnTarget(activeTab === LISTS_TAB ? target : null);
    },
    [handleBackToStopPlace, activeTab],
  );

  const handleOpenListsChange = useCallback((lists: Partial<OpenLists>) => {
    setOpenLists((current) => ({ ...current, ...lists }));
  }, []);

  const handleReturnTargetScrolled = useCallback(() => {
    setReturnTarget(null);
  }, []);

  const handleTabChange = useCallback((tabIndex: number) => {
    setReturnTarget(null);
    setActiveTab(tabIndex);
  }, []);

  const {
    stopPlace,
    originalStopPlace,
    isModified,
    canEdit,
    canDelete,
    canAddParking,
    canSaveParkingChanges,
    showSaveComment,
    canEditParking,
    canDeleteParking,
    versions,
    versionsLoading,
    confirmSaveDialogOpen,
    confirmGoBackOpen,
    confirmUndoOpen,
    terminateStopDialogOpen,
    deleteQuayDialogOpen,
    pendingDeleteQuayId,
    deleteParkingDialogOpen,
    requiredFieldsMissingOpen,
    tagsDialogOpen,
    altNamesDialogOpen,
    versionsDialogOpen,
    handleOpenSaveDialog,
    handleCloseSaveDialog,
    handleSave,
    handleAllowUserToGoBack,
    handleGoBack,
    handleCancelGoBack,
    handleOpenUndoDialog,
    handleCloseUndoDialog,
    handleUndo,
    handleOpenTerminateDialog,
    handleCloseTerminateDialog,
    handleTerminate,
    handleCloseDeleteQuayDialog,
    handleConfirmDeleteQuay,
    handleCloseDeleteParkingDialog,
    handleConfirmDeleteParking,
    handleCloseRequiredFieldsMissing,
    handleOpenTagsDialog,
    handleCloseTagsDialog,
    handleOpenAltNamesDialog,
    handleCloseAltNamesDialog,
    handleOpenVersionsDialog,
    handleCloseVersionsDialog,
    handleNameChange,
    handleDescriptionChange,
    handleSubmodeChange,
    handleWeightingChange,
    handleAddTag,
    handleGetTags,
    handleRemoveTag,
    handleFindTagByName,
    handleDeleteQuay,
    handleQuayPublicCodeChange,
    handleQuayPrivateCodeChange,
    handleQuayDescriptionChange,
    handleDeleteParking,
    handleParkingNameChange,
    handleParkingCapacityChange,
  } = useEditStopPage();

  // Whenever the current stop place identity changes (e.g. the user opens a
  // different stop from the map), return to the main stop panel — a quay/parking
  // sub-panel from the previously-open stop must not carry over.
  const currentStopId = stopPlace?.id;
  useEffect(() => {
    setView({ type: "stopPlace" });
    setOpenLists(ALL_LISTS_CLOSED);
    setReturnTarget(null);
  }, [currentStopId]);

  // Discard can remove the element a panel shows (an unsaved quay or
  // parking); go back to the stop instead of rendering an empty panel.
  const isShownElementMissing =
    (view.type === "quay" && !stopPlace?.quays?.[view.index]) ||
    (view.type === "parking" && !stopPlace?.parking?.[view.index]);
  useEffect(() => {
    if (isShownElementMissing) handleBackToStopPlace();
  }, [isShownElementMissing, handleBackToStopPlace]);

  if (!stopPlace) return null;

  const drawerWidth = useDrawerWidth();

  /* The live value comes first: the header, the panel field and the map bubble must
   * never disagree about the name. Falling back to the saved name only covers the
   * transient moment when the field has been cleared but not yet retyped. */
  const stopName =
    stopPlace.name ||
    originalStopPlace?.name ||
    formatMessage({ id: "new_stop_title" });

  const handleConfirmDeleteQuayAndBack = () => {
    handleConfirmDeleteQuay();
    handleBackToStopPlace();
  };

  const handleConfirmDeleteParkingAndBack = () => {
    handleConfirmDeleteParking();
    handleBackToStopPlace();
  };

  /* The whole stop is saved as one version, so quay and parking views use the
     stop's own Discard/Save, not a panel button that looked element-scoped
     (F-24). Deactivating the stop isn't offered next to "Delete quay".
     The stop's status banner comes along, so a quay of an older version says
     so too (F-96). */
  const withStopActions = (panel: React.ReactNode) => (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <StopStatusBanner stopPlace={stopPlace} />
      <Box sx={{ flex: 1, minHeight: 0 }}>{panel}</Box>
      <StopPlaceActionBar
        withDivider
        stopPlace={stopPlace}
        canEdit={canEdit}
        canDelete={canDelete}
        canSaveParkingChanges={canSaveParkingChanges}
        showTerminate={false}
        isModified={isModified}
        onOpenTerminateDialog={handleOpenTerminateDialog}
        onOpenUndoDialog={handleOpenUndoDialog}
        onOpenSaveDialog={handleOpenSaveDialog}
      />
    </Box>
  );

  const renderDrawerContent = () => {
    if (view.type === "quay") {
      return withStopActions(
        <QuayPanel
          quayIndex={view.index}
          stopPlace={stopPlace}
          canEdit={canEdit}
          onBack={() =>
            handleBackFromElement({ type: "quay", index: view.index })
          }
          onDelete={handleDeleteQuay}
          onPublicCodeChange={handleQuayPublicCodeChange}
          onPrivateCodeChange={handleQuayPrivateCodeChange}
          onDescriptionChange={handleQuayDescriptionChange}
        />,
      );
    }

    if (view.type === "parking") {
      return withStopActions(
        <ParkingPanel
          parkingIndex={view.index}
          stopPlace={stopPlace}
          canEdit={canEditParking(stopPlace.parking?.[view.index] ?? {})}
          canDelete={canDeleteParking(stopPlace.parking?.[view.index] ?? {})}
          onBack={() =>
            handleBackFromElement({ type: "parking", index: view.index })
          }
          onDelete={handleDeleteParking}
          onNameChange={handleParkingNameChange}
          onCapacityChange={handleParkingCapacityChange}
        />,
      );
    }

    return (
      <StopPlaceView
        stopPlace={stopPlace}
        stopName={stopName}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        openLists={openLists}
        onOpenListsChange={handleOpenListsChange}
        returnTarget={returnTarget}
        onReturnTargetScrolled={handleReturnTargetScrolled}
        canEdit={canEdit}
        canDelete={canDelete}
        canAddParking={canAddParking}
        canSaveParkingChanges={canSaveParkingChanges}
        isModified={isModified}
        onGoBack={handleAllowUserToGoBack}
        onToggle={handleToggle}
        onDeleteQuay={handleDeleteQuay}
        onDeleteParking={handleDeleteParking}
        onNameChange={handleNameChange}
        onDescriptionChange={handleDescriptionChange}
        onSubmodeChange={handleSubmodeChange}
        onWeightingChange={handleWeightingChange}
        onOpenSaveDialog={handleOpenSaveDialog}
        onOpenUndoDialog={handleOpenUndoDialog}
        onOpenTerminateDialog={handleOpenTerminateDialog}
        onOpenTagsDialog={handleOpenTagsDialog}
        onOpenAltNamesDialog={handleOpenAltNamesDialog}
        onOpenVersionsDialog={handleOpenVersionsDialog}
      />
    );
  };

  const minimizedBar = (
    <MinimizedBar
      icon={<span />}
      hasId={!!stopPlace.id}
      onExpand={handleToggle}
      onClose={handleAllowUserToGoBack}
      isMobile={isMobile}
      customHeader={
        <StopPlaceHeader
          stopPlace={stopPlace}
          stopName={stopName}
          onClose={handleAllowUserToGoBack}
          onToggle={handleToggle}
          isExpanded={false}
        />
      }
      tabStrip={
        <StopPlaceTabStrip activeTab={activeTab} onTabChange={handleOpenTab} />
      }
      actionBar={
        <StopPlaceActionBar
          stopPlace={stopPlace}
          canEdit={canEdit}
          canDelete={canDelete}
          canSaveParkingChanges={canSaveParkingChanges}
          isModified={isModified}
          onOpenTerminateDialog={handleOpenTerminateDialog}
          onOpenUndoDialog={handleOpenUndoDialog}
          onOpenSaveDialog={handleOpenSaveDialog}
        />
      }
    />
  );

  return (
    <>
      {/* MinimizedBar — visible only when drawer is collapsed */}
      {!isOpen && originalStopPlace && (
        <>
          {isMobile ? (
            <Slide direction="up" in={!isOpen} mountOnEnter unmountOnExit>
              <Box>{minimizedBar}</Box>
            </Slide>
          ) : (
            <Box
              sx={{
                position: "fixed",
                left: 0,
                top: appChromeTop,
                width: drawerWidth,
                zIndex: theme.zIndex.drawer,
              }}
            >
              {minimizedBar}
            </Box>
          )}
        </>
      )}

      {/* Drawer */}
      <Drawer
        variant="persistent"
        anchor="left"
        open={isOpen}
        transitionDuration={0}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            top: appChromeTop,
            height: belowAppChromeHeight,
            transform: isMobile
              ? isOpen
                ? "translateY(0)"
                : "translateY(100%)"
              : isOpen
                ? "translateY(0)"
                : "translateY(calc(-100% + 65px))",
            transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            bgcolor: "background.paper",
          }}
        >
          {renderDrawerContent()}
        </Box>
      </Drawer>

      {/* New stop wizard — shown automatically when a freshly placed stop loads */}
      <NewStopWizard
        open={!!stopPlace.isNewStop && !wizardConfirmed}
        allowance={getModalityAllowance(stopPlace.permissions)}
        onConfirm={(name, stopType, submode) => {
          handleNameChange(name);
          // Sets type, transportMode and submode together (F-15b, F-17).
          handleSubmodeChange(stopType, submode);
          setWizardConfirmed(true);
        }}
        onCancel={handleGoBack}
      />

      {/* All dialogs */}
      <StopPlaceDialogs
        stopPlace={stopPlace}
        canEdit={canEdit}
        canDelete={canDelete}
        showSaveComment={showSaveComment}
        formatMessage={formatMessage}
        confirmSaveDialogOpen={confirmSaveDialogOpen}
        confirmGoBackOpen={confirmGoBackOpen}
        confirmUndoOpen={confirmUndoOpen}
        terminateStopDialogOpen={terminateStopDialogOpen}
        deleteQuayDialogOpen={deleteQuayDialogOpen}
        pendingDeleteQuayId={pendingDeleteQuayId}
        deleteParkingDialogOpen={deleteParkingDialogOpen}
        requiredFieldsMissingOpen={requiredFieldsMissingOpen}
        tagsDialogOpen={tagsDialogOpen}
        altNamesDialogOpen={altNamesDialogOpen}
        versionsDialogOpen={versionsDialogOpen}
        versions={versions}
        versionsLoading={versionsLoading}
        handleSave={handleSave}
        handleCloseSaveDialog={handleCloseSaveDialog}
        handleGoBack={handleGoBack}
        handleCancelGoBack={handleCancelGoBack}
        handleUndo={handleUndo}
        handleCloseUndoDialog={handleCloseUndoDialog}
        handleTerminate={handleTerminate}
        handleCloseTerminateDialog={handleCloseTerminateDialog}
        handleConfirmDeleteQuay={handleConfirmDeleteQuayAndBack}
        handleCloseDeleteQuayDialog={handleCloseDeleteQuayDialog}
        handleConfirmDeleteParking={handleConfirmDeleteParkingAndBack}
        handleCloseDeleteParkingDialog={handleCloseDeleteParkingDialog}
        handleCloseRequiredFieldsMissing={handleCloseRequiredFieldsMissing}
        handleCloseTagsDialog={handleCloseTagsDialog}
        handleAddTag={handleAddTag}
        handleGetTags={handleGetTags}
        handleRemoveTag={handleRemoveTag}
        handleFindTagByName={handleFindTagByName}
        handleCloseAltNamesDialog={handleCloseAltNamesDialog}
        handleCloseVersionsDialog={handleCloseVersionsDialog}
      />
    </>
  );
};
