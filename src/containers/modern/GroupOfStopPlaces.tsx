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

import { useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { useIntl } from "react-intl";
import { useParams } from "react-router-dom";
import { StopPlacesGroupActions, UserActions } from "../../actions/";
import { getGroupOfStopPlacesById } from "../../actions/TiamatActions.modern";
import { wasGroupJustPrefetched } from "../../components/modern/Shared/Membership/groupPrefetch";
import { EditGroupOfStopPlaces } from "../../components/modern/GroupOfStopPlaces";
import { LoadingDialog } from "../../components/modern/Shared";
import { LoadErrorDialog } from "../../components/modern/Shared/LoadErrorDialog";
import { useAppDispatch, useAppSelector } from "../../store/hooks";

type ErrorType = "NOT_FOUND" | "SERVER_ERROR";

const ERROR_MESSAGE_IDS: Record<ErrorType, string> = {
  NOT_FOUND: "group_not_found",
  SERVER_ERROR: "error_unable_to_load_stop",
};

interface ErrorDialog {
  open: boolean;
  type: ErrorType;
}

/**
 * Modern container for Group of Stop Places
 * Handles loading, error states, and map rendering
 */
const GroupOfStopPlaces: React.FC = () => {
  const dispatch = useAppDispatch();
  const { formatMessage } = useIntl();
  const [isLoadingGroup, setIsLoadingGroup] = useState(false);
  const [errorDialog, setErrorDialog] = useState<ErrorDialog>({
    open: false,
    type: "NOT_FOUND",
  });

  // Redux state
  const isFetchingMember = useAppSelector(
    (state) => state.stopPlacesGroup.isFetchingMember,
  );
  const sourceForNewGroup = useAppSelector(
    (state) => state.stopPlacesGroup.sourceForNewGroup,
  );
  const groupName = useAppSelector(
    (state) =>
      (state.stopPlacesGroup as any).current?.name as string | undefined,
  );

  const handleErrorDialogClose = () => {
    dispatch(UserActions.navigateTo("/", ""));
    setErrorDialog({
      open: false,
      type: "NOT_FOUND",
    });
  };

  const handleNewGroupOfStopPlace = useCallback(() => {
    if (sourceForNewGroup) {
      dispatch(StopPlacesGroupActions.createNewGroup(sourceForNewGroup));
    } else {
      dispatch(UserActions.navigateTo("/", ""));
    }
  }, [dispatch, sourceForNewGroup]);

  const handleFetchGroup = useCallback(
    (groupId: string) => {
      setIsLoadingGroup(true);

      dispatch(getGroupOfStopPlacesById(groupId))
        .then(({ data }: any) => {
          setIsLoadingGroup(false);
          if (data.groupOfStopPlaces && !data.groupOfStopPlaces.length) {
            setErrorDialog({
              open: true,
              type: "NOT_FOUND",
            });
          }
        })
        .catch(() => {
          setErrorDialog({
            open: true,
            type: "SERVER_ERROR",
          });
        });
    },
    [dispatch],
  );

  // Get groupId from route params
  const { groupId } = useParams<{ groupId: string }>();

  useEffect(() => {
    if (!groupId) return;

    const isNewGroup = groupId === "new";

    if (isNewGroup) {
      handleNewGroupOfStopPlace();
    } else if (!wasGroupJustPrefetched(groupId)) {
      // The group chip already fetched it on the way here (S-3).
      handleFetchGroup(groupId);
    }
  }, [groupId, handleNewGroupOfStopPlace, handleFetchGroup]); // Re-fetch when groupId changes

  const pageTitle =
    groupId === "new" ? formatMessage({ id: "new_group" }) : groupName;

  /* The same loading and error dialogs as the stop place route (C1), and
     the group's name in the browser tab. */
  return (
    <div>
      {pageTitle && <Helmet title={pageTitle} />}
      {!isLoadingGroup && !errorDialog.open && <EditGroupOfStopPlaces />}
      <LoadingDialog
        open={isLoadingGroup || !!isFetchingMember}
        message={formatMessage({ id: "loading" })}
      />
      <LoadErrorDialog
        open={errorDialog.open}
        message={formatMessage({ id: ERROR_MESSAGE_IDS[errorDialog.type] })}
        onClose={handleErrorDialogClose}
      />
    </div>
  );
};

export default GroupOfStopPlaces;
