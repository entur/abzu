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

import type { Ref } from "react";
import { AvailabilityConditionRow } from "../../../models/availabilityCondition";
import { ElementChangeStatus } from "../Shared/ElementStatus";

// --- Core domain types ---

export interface Tag {
  name: string;
  comment?: string;
}

export interface ValidBetween {
  fromDate?: string;
  toDate?: string;
}

export interface Quay {
  id?: string;
  location?: number[];
  publicCode?: string;
  privateCode?: { value?: string } | string;
  description?: string;
  compassBearing?: number;
  importedId?: string[];
  keyValues?: Array<{ key: string; values: string[] }>;
  notSaved?: boolean;
  accessibilityAssessment?: {
    limitations?: {
      wheelchairAccess?: string;
      stepFreeAccess?: string;
      audibleSignalsAvailable?: string;
      visualSignsAvailable?: string;
      escalatorFreeAccess?: string;
      liftFreeAccess?: string;
    };
  };
  boardingPositions?: Array<{
    id?: string;
    publicCode?: string;
    location?: [number, number];
  }>;
  // Equipment / facilities (managed by EquipmentActions)
  placeEquipments?: any;
  mobilityFacilities?: any[];
  facilities?: any[];
}

export interface CapacityEntry {
  id?: string;
  parkingVehicleType: string | null;
  parkingUserType: string | null;
  parkingStayType: string | null;
  numberOfSpaces: number | string | null;
  numberOfSpacesWithRechargePoint: number | string | null;
  isNew?: boolean;
}

export interface CycleStorageEntry {
  id?: string;
  cycleStorageType?: string | null;
  numberOfSpaces?: number | string | null;
}

export interface Parking {
  id?: string;
  name?: string;
  /** Tiamat's rights for this saved parking. Absent on an unsaved one. */
  permissions?: { canEdit?: boolean | null; canDelete?: boolean | null } | null;
  parkingType?: string;
  hasFullFieldSet?: boolean;
  isForPedalCycle?: boolean;
  parkingLayout?: string;
  parkingPaymentProcess?: string[];
  paymentMethods?: string[];
  rechargingAvailable?: boolean | null;
  secure?: boolean | null;
  lighting?: string | null;
  covered?: string | null;
  organisationRef?: string | null;
  organisationRefChanged?: boolean;
  totalCapacity?: number | string | null;
  parkingVehicleTypes?: string[];
  capacityEntries?: CapacityEntry[];
  parkingProperties?: { spaces?: Partial<CapacityEntry>[] | null }[] | null;
  /** Every equipment kind as loaded. The editor changes cycle storage only. */
  placeEquipments?: {
    id?: string;
    cycleStorageEquipment?: CycleStorageEntry[] | null;
  } | null;
  placeEquipmentsChanged?: boolean;
  hasExpired?: boolean;
  validBetween?: ValidBetween;
  accessibilityAssessment?: {
    limitations?: {
      stepFreeAccess?: string;
    };
  };
  notSaved?: boolean;
  availabilityConditions?: AvailabilityConditionRow[];
  availabilityConditionsChanged?: boolean;
}

export interface StopPlace {
  /** Behind the StopPlaceUrl feature flag. */
  url?: string | null;
  /** Stop-level codes, shown when enabled in the settings. */
  publicCode?: string;
  privateCode?: string;
  id?: string;
  name: string;
  description?: string;
  stopPlaceType?: string;
  submode?: string | null;
  /** Tiamat's per-stop (or, for a new stop, per-location) permissions. */
  permissions?: {
    canEdit?: boolean;
    canDelete?: boolean;
    allowedStopPlaceTypes?: string[];
    bannedStopPlaceTypes?: string[];
    allowedSubmodes?: string[];
    bannedSubmodes?: string[];
  };
  quays?: Quay[];
  parking?: Parking[];
  tags?: Tag[];
  importedId?: string[];
  alternativeNames?: any[];
  keyValues?: Array<{ key: string; values: string[] }>;
  isParent?: boolean;
  isNewStop?: boolean;
  isChildOfParent?: boolean;
  parentStop?: { id: string; name: string };
  groups?: Array<{ id: string; name: string }>;
  hasExpired?: boolean;
  permanentlyTerminated?: boolean;
  validBetween?: ValidBetween;
  version?: number;
  topographicPlace?: string;
  parentTopographicPlace?: string;
  tariffZones?: Array<{ id: string; name?: { value: string } }>;
  location?: [number, number];
  weighting?: string;
}

// --- Component props ---

export interface EditStopPageProps {
  open?: boolean;
}

export interface StopPlaceGeneralSectionProps {
  stopPlace: StopPlace;
  canEdit: boolean;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  /** Single atomic modality change — sets stop type + submode together. */
  onModalityChange: (stopPlaceType: string, submode: string | null) => void;
  onWeightingChange: (value: string) => void;
  version?: number;
  onOpenVersions: () => void;
  onOpenTimetable?: () => void;
  onOpenTags: () => void;
  onOpenAltNames: () => void;
}

/** Which element lists of the stop panel are open. */
export interface OpenLists {
  quays: boolean;
  parking: boolean;
}

/** The element row the stop panel scrolls into view after Back. */
export interface ReturnTarget {
  type: "quay" | "parking";
  index: number;
}

export interface QuaysSectionProps {
  quays: Quay[];
  canEdit: boolean;
  /** Controlled by EditStopPage so the list survives a visit to a quay panel. */
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** Index of the quay row to scroll into view once, or null. */
  scrollToIndex?: number | null;
  onScrolled?: () => void;
  onDeleteQuay: (index: number) => void;
  onNavigateToQuay: (index: number) => void;
}

export interface QuayItemProps {
  quay: Quay;
  index: number;
  canEdit: boolean;
  focused: boolean;
  onDelete: () => void;
  onNavigate: () => void;
  /** Receives the row element, so the section can scroll it into view. */
  rowRef?: Ref<HTMLDivElement>;
  /** Pending-change state; `deleted` renders a non-interactive ghost row */
  status?: ElementChangeStatus;
}

export interface ParkingSectionProps {
  parking: Parking[];
  /** The right to edit the stop place itself. */
  canEdit: boolean;
  /** True when a parking can be added, whatever the right on the stop place. */
  canAddParking?: boolean;
  /** Controlled by EditStopPage so the list survives a visit to a parking panel. */
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** Index of the parking row to scroll into view once, or null. */
  scrollToIndex?: number | null;
  onScrolled?: () => void;
  onDeleteParking: (index: number) => void;
  onNavigateToParking: (index: number) => void;
}

export interface ParkingItemProps {
  parking: Parking;
  index: number;
  canEdit: boolean;
  /** Shows the delete button. Follows `canEdit` when not given. */
  canDelete?: boolean;
  focused: boolean;
  onDelete: () => void;
  onNavigate: () => void;
  /** Receives the row element, so the section can scroll it into view. */
  rowRef?: Ref<HTMLDivElement>;
  /** Pending-change state; `deleted` renders a non-interactive ghost row */
  status?: ElementChangeStatus;
}

export interface QuayPanelProps {
  quayIndex: number;
  stopPlace: StopPlace;
  canEdit: boolean;
  onBack: () => void;
  onDelete: (index: number) => void;
  onPublicCodeChange: (index: number, value: string) => void;
  onPrivateCodeChange: (index: number, value: string) => void;
  onDescriptionChange: (index: number, value: string) => void;
}

export interface ParkingPanelProps {
  parkingIndex: number;
  stopPlace: StopPlace;
  canEdit: boolean;
  /** Shows the delete button. Follows `canEdit` when not given. */
  canDelete?: boolean;
  onBack: () => void;
  onDelete: (index: number) => void;
  onNameChange: (index: number, value: string) => void;
  onCapacityChange: (index: number, value: string) => void;
}

export interface StopPlaceViewProps {
  stopPlace: StopPlace;
  stopName: string;
  /** Index of the selected editor tab; owned by EditStopPage. */
  activeTab: number;
  onTabChange: (tabIndex: number) => void;
  /** Open state of the quay and parking lists; owned by EditStopPage. */
  openLists: OpenLists;
  onOpenListsChange: (lists: Partial<OpenLists>) => void;
  /** The element row to scroll into view after Back, or null. */
  returnTarget: ReturnTarget | null;
  onReturnTargetScrolled: () => void;
  canEdit: boolean;
  canDelete: boolean;
  /** True when a parking can be added, whatever the right on the stop place. */
  canAddParking?: boolean;
  /** True when the user changed a parking and may save that change. */
  canSaveParkingChanges?: boolean;
  isModified: boolean;
  onGoBack: () => void;
  onToggle: () => void;
  onDeleteQuay: (index: number) => void;
  onDeleteParking: (index: number) => void;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSubmodeChange: (stopPlaceType: string, submode: string | null) => void;
  onWeightingChange: (value: string) => void;
  onOpenSaveDialog: () => void;
  onOpenUndoDialog: () => void;
  onOpenTerminateDialog: () => void;
  onOpenTagsDialog: () => void;
  onOpenAltNamesDialog: () => void;
  onOpenVersionsDialog: () => void;
}

export interface StopPlaceDialogsProps {
  stopPlace: StopPlace | null;
  canEdit: boolean;
  canDelete: boolean;
  /** False hides the version comment: only parkings changed, so no stop version is saved. */
  showSaveComment?: boolean;
  formatMessage: (descriptor: { id: string }) => string;
  confirmSaveDialogOpen: boolean;
  confirmGoBackOpen: boolean;
  confirmUndoOpen: boolean;
  terminateStopDialogOpen: boolean;
  deleteQuayDialogOpen: boolean;
  deleteParkingDialogOpen: boolean;
  requiredFieldsMissingOpen: boolean;
  tagsDialogOpen: boolean;
  altNamesDialogOpen: boolean;
  versionsDialogOpen: boolean;
  versions: any[];
  versionsLoading: boolean;
  handleSave: (userInput: { comment: string }) => Promise<void>;
  handleCloseSaveDialog: () => void;
  handleGoBack: () => void;
  handleCancelGoBack: () => void;
  handleUndo: () => void;
  handleCloseUndoDialog: () => void;
  handleTerminate: (
    shouldHardDelete: boolean,
    shouldTerminatePermanently: boolean,
    comment: string,
    dateTime: string,
  ) => void;
  handleCloseTerminateDialog: () => void;
  handleConfirmDeleteQuay: () => void;
  handleCloseDeleteQuayDialog: () => void;
  /** Quay queued for deletion, used to look up its timetable usage */
  pendingDeleteQuayId: string | null;
  handleConfirmDeleteParking: () => void;
  handleCloseDeleteParkingDialog: () => void;
  handleCloseRequiredFieldsMissing: () => void;
  handleCloseTagsDialog: () => void;
  handleAddTag: (idReference: string, name: string, comment: string) => any;
  handleGetTags: (idReference: string) => any;
  handleRemoveTag: (name: string, idReference: string) => any;
  handleFindTagByName: (name: string) => any;
  handleCloseAltNamesDialog: () => void;
  handleCloseVersionsDialog: () => void;
}

// --- Hook return types ---

export interface UseEditStopPageReturn {
  // State
  stopPlace: StopPlace | null;
  originalStopPlace: StopPlace | null;
  isModified: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canAddParking: boolean;
  canSaveParkingChanges: boolean;
  showSaveComment: boolean;
  /** Per-parking rights, see `parkingPermissions`. */
  canEditParking: (parking: Parking) => boolean;
  canDeleteParking: (parking: Parking) => boolean;

  // Versions
  versions: any[];
  versionsLoading: boolean;

  // Dialog states
  confirmSaveDialogOpen: boolean;
  confirmGoBackOpen: boolean;
  confirmUndoOpen: boolean;
  terminateStopDialogOpen: boolean;
  deleteQuayDialogOpen: boolean;
  deleteParkingDialogOpen: boolean;
  requiredFieldsMissingOpen: boolean;
  tagsDialogOpen: boolean;
  altNamesDialogOpen: boolean;
  versionsDialogOpen: boolean;

  // Dialog handlers
  handleOpenSaveDialog: () => void;
  handleCloseSaveDialog: () => void;
  handleSave: (userInput: { comment: string }) => Promise<void>;
  handleAllowUserToGoBack: () => void;
  handleGoBack: () => void;
  handleCancelGoBack: () => void;
  handleOpenUndoDialog: () => void;
  handleCloseUndoDialog: () => void;
  handleUndo: () => void;
  handleOpenTerminateDialog: () => void;
  handleCloseTerminateDialog: () => void;
  handleTerminate: (
    shouldHardDelete: boolean,
    shouldTerminatePermanently: boolean,
    comment: string,
    dateTime: string,
  ) => void;
  handleCloseDeleteQuayDialog: () => void;
  handleConfirmDeleteQuay: () => void;
  /** Quay queued for deletion, used to look up its timetable usage */
  pendingDeleteQuayId: string | null;
  handleCloseDeleteParkingDialog: () => void;
  handleConfirmDeleteParking: () => void;
  handleOpenRequiredFieldsMissing: () => void;
  handleCloseRequiredFieldsMissing: () => void;
  handleOpenTagsDialog: () => void;
  handleCloseTagsDialog: () => void;
  handleOpenAltNamesDialog: () => void;
  handleCloseAltNamesDialog: () => void;
  handleOpenVersionsDialog: () => void;
  handleCloseVersionsDialog: () => void;

  // Form handlers
  handleNameChange: (value: string) => void;
  handleDescriptionChange: (value: string) => void;
  handleTypeChange: (type: string) => void;
  handleSubmodeChange: (stopPlaceType: string, submode: string | null) => void;
  handleWeightingChange: (value: string) => void;
  handleAddTag: (idReference: string, name: string, comment: string) => any;
  handleGetTags: (idReference: string) => any;
  handleRemoveTag: (name: string, idReference: string) => any;
  handleFindTagByName: (name: string) => any;

  // Quay handlers
  handleDeleteQuay: (index: number) => void;
  handleQuayPublicCodeChange: (index: number, value: string) => void;
  handleQuayPrivateCodeChange: (index: number, value: string) => void;
  handleQuayDescriptionChange: (index: number, value: string) => void;

  // Parking handlers
  handleDeleteParking: (index: number) => void;
  handleParkingNameChange: (index: number, value: string) => void;
  handleParkingCapacityChange: (index: number, value: string) => void;
}
