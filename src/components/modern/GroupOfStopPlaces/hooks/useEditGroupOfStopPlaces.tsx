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

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { StopPlacesGroupActions, UserActions } from "../../../../actions/";
import {
  deleteGroupOfStopPlaces,
  getGroupOfStopPlacesById,
  saveGroupOfStopPlaces,
} from "../../../../actions/TiamatActions.modern";
import { replaceTo } from "../../../../actions/NavigationActions.modern";
import { addMembersToGroup } from "../../../../actions/StopPlacesGroupActions.modern";
import mapHelper from "../../../../modelUtils/mapToQueryVariables";
import Routes from "../../../../routes/";
import { useNotice } from "../../Shared/Notice";
import { RootState, UseEditGroupOfStopPlacesReturn } from "../types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AppDispatch = any;

const GROUP_DELETE_REFUSED = "Tiamat did not delete the group";

/**
 * Custom hook for managing group of stop places editing logic
 * Handles all state management and business logic
 */
export const useEditGroupOfStopPlaces = (): UseEditGroupOfStopPlacesReturn => {
  const dispatch = useDispatch<AppDispatch>();
  const showNotice = useNotice();

  // Redux state
  const groupOfStopPlaces = useSelector(
    (state: RootState) => state.stopPlacesGroup.current,
  );
  const originalGOS = useSelector(
    (state: RootState) => state.stopPlacesGroup.original,
  );
  const isModified = useSelector(
    (state: RootState) => state.stopPlacesGroup.isModified,
  );
  const canEdit = groupOfStopPlaces.permissions?.canEdit ?? false;
  const canDelete = groupOfStopPlaces.permissions?.canDelete ?? false;

  // Dialog states
  const [confirmSaveDialogOpen, setConfirmSaveDialogOpen] = useState(false);
  const [confirmGoBackOpen, setConfirmGoBackOpen] = useState(false);
  const [confirmUndoOpen, setConfirmUndoOpen] = useState(false);
  const [confirmDeleteDialogOpen, setConfirmDeleteDialogOpen] = useState(false);

  // Save handlers
  const handleOpenSaveDialog = () => setConfirmSaveDialogOpen(true);
  const handleCloseSaveDialog = () => setConfirmSaveDialogOpen(false);

  /* Rejects when Tiamat refuses, so the save dialog stays open and says so
     (it used to close as if the group had been saved). */
  const handleSave = async ({
    comment,
  }: {
    comment: string;
  }): Promise<void> => {
    const variables = {
      ...mapHelper.mapGroupOfStopPlaceToVariables(groupOfStopPlaces),
      versionComment: comment || null,
    };
    const groupId: string = await dispatch(saveGroupOfStopPlaces(variables));
    /* The save response has no member validity, so expired members would
       read as active again (F-87). An existing group stays on its route and
       isn't refetched there; a new one is, when the route changes to its id.
       The save has succeeded, so a failed reload keeps what is shown. */
    if (groupOfStopPlaces.id) {
      await dispatch(getGroupOfStopPlacesById(groupId)).catch(() => undefined);
    }
    setConfirmSaveDialogOpen(false);
    /* A new group leaves /group/new for its id, replacing the entry so Back
       doesn't reopen an empty draft; an existing one stays where it is (W5). */
    if (!groupOfStopPlaces.id) {
      dispatch(replaceTo(`/${Routes.GROUP_OF_STOP_PLACE}/`, groupId));
    }
    showNotice({ messageId: "notice_saved", severity: "success" });
  };

  // Go back handlers
  const handleAllowUserToGoBack = () => {
    if (isModified) {
      setConfirmGoBackOpen(true);
    } else {
      handleGoBack();
    }
  };

  /* Also the confirm of "discard changes": discard first, so the
     unsaved-changes guard lets the navigation through without asking again. */
  const handleGoBack = () => {
    setConfirmGoBackOpen(false);
    dispatch(StopPlacesGroupActions.discardChanges());
    dispatch(UserActions.navigateTo("/", ""));
  };

  const handleCancelGoBack = () => setConfirmGoBackOpen(false);

  // Undo handlers
  const handleOpenUndoDialog = () => setConfirmUndoOpen(true);
  const handleCloseUndoDialog = () => setConfirmUndoOpen(false);

  const handleUndo = () => {
    setConfirmUndoOpen(false);
    dispatch(StopPlacesGroupActions.discardChanges());
  };

  // Delete handlers
  const handleOpenDeleteDialog = () => setConfirmDeleteDialogOpen(true);
  const handleCloseDeleteDialog = () => setConfirmDeleteDialogOpen(false);

  /* Rejects when the delete fails, so the confirm dialog shows it. Tiamat
     answers a refused delete with `false`, not an error (WB6). */
  const handleDelete = async (): Promise<void> => {
    if (!groupOfStopPlaces.id) return;
    const result = await dispatch(
      deleteGroupOfStopPlaces(groupOfStopPlaces.id),
    );
    if (result?.data?.deleteGroupOfStopPlaces !== true) {
      throw new Error(GROUP_DELETE_REFUSED);
    }
    setConfirmDeleteDialogOpen(false);
    // Replace, so Back doesn't land on the deleted group (W5).
    dispatch(replaceTo("/", ""));
    showNotice({ messageId: "notice_deleted", severity: "success" });
  };

  // Form field handlers
  const handleNameChange = (value: string) => {
    dispatch(StopPlacesGroupActions.changeName(value));
  };

  const handleDescriptionChange = (value: string) => {
    dispatch(StopPlacesGroupActions.changeDescription(value));
  };

  // Member handlers
  const handleAddMembers = (memberIds: string[]) => {
    // On a failed lookup the thunk restores the group; nothing is added.
    dispatch(addMembersToGroup(memberIds)).catch(() => undefined);
  };

  const handleRemoveMember = (stopPlaceId: string) => {
    dispatch(StopPlacesGroupActions.removeMemberFromGroup(stopPlaceId));
  };

  return {
    // State
    groupOfStopPlaces,
    originalGOS,
    isModified,
    canEdit,
    canDelete,

    // Dialog states
    confirmSaveDialogOpen,
    confirmGoBackOpen,
    confirmUndoOpen,
    confirmDeleteDialogOpen,

    // Handlers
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
  };
};
