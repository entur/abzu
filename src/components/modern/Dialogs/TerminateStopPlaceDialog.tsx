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

import { Box } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { ActionDialog } from "./ActionDialog";
import {
  ChildrenDetachConfirm,
  ChildToDetach,
  DateTimeSelection,
  StopPlaceInfo,
  TerminationOptions,
  UsageWarning,
} from "./TerminateStopPlaceDialog/components";
import {
  useTerminateDialog,
  WarningInfo,
} from "./TerminateStopPlaceDialog/hooks/useTerminateDialog";

interface ValidBetween {
  fromDate?: string;
  toDate?: string;
}

interface StopPlace {
  id?: string;
  name: string;
  hasExpired?: boolean;
  isChildOfParent?: boolean;
  isParent?: boolean;
}

const NO_CHILDREN: ChildToDetach[] = [];

export interface TerminateStopPlaceDialogProps {
  open: boolean;
  handleClose: () => void;
  handleConfirm: (
    shouldHardDelete: boolean,
    shouldTerminatePermanently: boolean,
    comment: string,
    dateTime: string,
  ) => void | Promise<unknown>;
  stopPlace: StopPlace;
  previousValidBetween?: ValidBetween;
  canDeleteStop?: boolean;
  isLoading?: boolean;
  serverTimeDiff: number;
  warningInfo?: WarningInfo | string;
  /** A multimodal parent's saved children; detached before deactivating. */
  childrenToDetach?: ChildToDetach[];
}

/**
 * Terminate Stop Place Dialog component
 * Refactored into focused components for better maintainability
 * Handles stop place termination with date/time selection and various options
 */
/** The confirm says what will happen: delete, terminate for good, or deactivate. */
const confirmLabelId = (
  shouldHardDelete: boolean,
  shouldTerminatePermanently: boolean,
): string => {
  if (shouldHardDelete) return "delete_stop_place";
  if (shouldTerminatePermanently) return "terminate_permanently_confirm";
  return "terminate_stop_place";
};

export const TerminateStopPlaceDialog: React.FC<
  TerminateStopPlaceDialogProps
> = ({
  open,
  handleClose,
  handleConfirm,
  stopPlace,
  previousValidBetween,
  canDeleteStop,
  isLoading,
  serverTimeDiff,
  warningInfo,
  childrenToDetach = NO_CHILDREN,
}) => {
  const { formatMessage } = useIntl();

  const {
    state,
    setState,
    shouldHardDelete,
    shouldTerminatePermanently,
    date,
    time,
    comment,
    isChildrenDetachConfirmed,
    needsChildrenDetachConfirm,
    earliestFrom,
    dateTimeDisabled,
    getConfirmIsDisabled,
    handleConfirmClick,
  } = useTerminateDialog({
    open,
    stopPlace,
    previousValidBetween,
    serverTimeDiff,
    isLoading,
    warningInfo,
    childrenToDetachCount: childrenToDetach.length,
    handleConfirm,
  });

  // A rejected confirm keeps the dialog open with the reason; it used to
  // fail without a word.
  return (
    <ActionDialog
      open={open}
      title={formatMessage({ id: "terminate_stop_title" })}
      onClose={handleClose}
      confirmLabel={formatMessage({
        id: confirmLabelId(shouldHardDelete, shouldTerminatePermanently),
      })}
      onConfirm={handleConfirmClick}
      confirmDisabled={getConfirmIsDisabled()}
      failureMessageId="terminate_stop_failed"
      destructive
    >
      <Box sx={{ pt: 1 }}>
        <StopPlaceInfo
          stopPlaceName={stopPlace.name}
          stopPlaceId={stopPlace.id}
          hasExpired={stopPlace.hasExpired}
        />

        {/* A multimodal stop has no journeys of its own, and its
              children stay active, so there is no usage to warn about. */}
        {!stopPlace.isParent && (
          <UsageWarning
            warningInfo={warningInfo}
            stopPlaceId={stopPlace.id}
            date={date}
          />
        )}

        {needsChildrenDetachConfirm && (
          <ChildrenDetachConfirm
            childrenToDetach={childrenToDetach}
            isConfirmed={isChildrenDetachConfirmed}
            onConfirmedChange={(isConfirmed) =>
              setState({ ...state, isChildrenDetachConfirmed: isConfirmed })
            }
          />
        )}

        <DateTimeSelection
          date={date}
          time={time}
          comment={comment}
          earliestFrom={earliestFrom}
          disabled={dateTimeDisabled}
          onDateChange={(newValue) =>
            newValue && setState({ ...state, date: newValue })
          }
          onTimeChange={(newValue) =>
            newValue && setState({ ...state, time: newValue })
          }
          onCommentChange={(value) => setState({ ...state, comment: value })}
        />

        <TerminationOptions
          shouldTerminatePermanently={shouldTerminatePermanently}
          shouldHardDelete={shouldHardDelete}
          canDeleteStop={canDeleteStop}
          onTerminatePermanentlyChange={(checked) =>
            setState({ ...state, shouldTerminatePermanently: checked })
          }
          onHardDeleteChange={(checked) =>
            setState({ ...state, shouldHardDelete: checked })
          }
        />
      </Box>
    </ActionDialog>
  );
};
