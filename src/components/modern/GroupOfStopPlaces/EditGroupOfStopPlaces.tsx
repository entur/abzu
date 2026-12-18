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

import { useMediaQuery, useTheme } from "@mui/material";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { useDrawerOpen } from "../Shared/hooks/useDrawerOpen";
import { useDrawerWidth } from "../Shared/hooks/useDrawerWidth";
import {
  GroupOfStopPlacesDialogs,
  GroupOfStopPlacesDrawerContent,
  GroupOfStopPlacesMinimizedBar,
} from "./components";
import { useEditGroupOfStopPlaces } from "./hooks/useEditGroupOfStopPlaces";
import { useFitMapToGroupMembers } from "./hooks/useFitMapToGroupMembers";
import { EditGroupOfStopPlacesProps, RootState } from "./types";

/**
 * Modern Edit Group of Stop Places component
 * Refactored into focused components for better maintainability
 * Features a collapsible drawer with minimized bar and full edit view
 */
export const EditGroupOfStopPlaces: React.FC<EditGroupOfStopPlacesProps> = ({
  open: controlledOpen,
  onClose: controlledOnClose,
}) => {
  const theme = useTheme();
  const { formatMessage } = useIntl();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Local state for drawer and mini dialogs (sticky: remembers user preference)
  const { isDrawerOpen: internalOpen, setDrawerOpen } = useDrawerOpen();

  // Determine if we're using controlled or uncontrolled mode
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const handleToggle = () => {
    if (isControlled && controlledOnClose) {
      controlledOnClose();
    } else {
      const next = !internalOpen;
      setDrawerOpen(next);
    }
  };

  // Get all state and handlers from custom hook
  const {
    groupOfStopPlaces,
    originalGOS,
    isModified,
    canEdit,
    canDelete,
    confirmSaveDialogOpen,
    confirmGoBackOpen,
    confirmUndoOpen,
    confirmDeleteDialogOpen,
    handleOpenSaveDialog,
    handleCloseSaveDialog,
    handleSave,
    handleAllowUserToGoBack,
    handleGoBack,
    handleCancelGoBack,
    handleOpenUndoDialog,
    handleCloseUndoDialog,
    handleUndo,
    handleOpenDeleteDialog,
    handleCloseDeleteDialog,
    handleDelete,
    handleNameChange,
    handleDescriptionChange,
    handleAddMembers,
    handleRemoveMember,
  } = useEditGroupOfStopPlaces();

  // Centre position from Redux, used for map centring
  const centerPosition = useSelector(
    (state: RootState) => state.stopPlacesGroup.centerPosition,
  );

  // Determine drawer width based on screen size
  const drawerWidth = useDrawerWidth();

  /* The mobile drawer covers the whole map; the fit then uses the full map,
     which shows once the drawer is collapsed. */
  const drawerInset =
    isOpen && typeof drawerWidth === "number" ? drawerWidth : 0;
  useFitMapToGroupMembers(drawerInset);

  return (
    <>
      {/* Minimized Bar */}
      <GroupOfStopPlacesMinimizedBar
        groupOfStopPlaces={groupOfStopPlaces}
        originalGOS={originalGOS}
        centerLocation={centerPosition}
        isOpen={isOpen}
        isModified={isModified}
        canEdit={canEdit}
        canDelete={canDelete}
        isMobile={isMobile}
        onExpand={handleToggle}
        onClose={handleAllowUserToGoBack}
        onOpenDelete={handleOpenDeleteDialog}
        onOpenUndo={handleOpenUndoDialog}
        onOpenSave={handleOpenSaveDialog}
      />

      {/* Drawer Content */}
      <GroupOfStopPlacesDrawerContent
        groupOfStopPlaces={groupOfStopPlaces}
        originalGOS={originalGOS}
        centerPosition={centerPosition}
        isOpen={isOpen}
        isModified={isModified}
        canEdit={canEdit}
        canDelete={canDelete}
        onGoBack={handleAllowUserToGoBack}
        onCollapse={handleToggle}
        onNameChange={handleNameChange}
        onDescriptionChange={handleDescriptionChange}
        onAddMembers={handleAddMembers}
        onRemoveMember={handleRemoveMember}
        onOpenDelete={handleOpenDeleteDialog}
        onOpenUndo={handleOpenUndoDialog}
        onOpenSave={handleOpenSaveDialog}
      />

      {/* All Dialogs */}
      <GroupOfStopPlacesDialogs
        formatMessage={formatMessage}
        confirmSaveDialogOpen={confirmSaveDialogOpen}
        confirmGoBackOpen={confirmGoBackOpen}
        confirmUndoOpen={confirmUndoOpen}
        confirmDeleteDialogOpen={confirmDeleteDialogOpen}
        handleSave={handleSave}
        handleCloseSaveDialog={handleCloseSaveDialog}
        handleGoBack={handleGoBack}
        handleCancelGoBack={handleCancelGoBack}
        handleUndo={handleUndo}
        handleCloseUndoDialog={handleCloseUndoDialog}
        handleDelete={handleDelete}
        handleCloseDeleteDialog={handleCloseDeleteDialog}
      />
    </>
  );
};
