import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { IntlProvider } from "react-intl";
import { describe, expect, test, vi } from "vitest";
import { StopPlaceActionBar } from "../components/modern/EditStopPage/components/StopPlaceActionBar";
import { SaveDialog } from "../components/modern/Dialogs/SaveDialog";
import enMessages from "../static/lang/en.json";

vi.mock("../components/modern/Shared/StopNameAndType", () => ({
  isStopPlaceTypeValid: () => true,
  useHiddenStopTypes: () => [],
}));

const STOP = {
  id: "NSR:StopPlace:1",
  name: "Stop",
  stopPlaceType: "busStation",
};

const renderBar = (props: {
  canEdit: boolean;
  canSaveParkingChanges: boolean;
}) =>
  render(
    <IntlProvider locale="en" messages={enMessages}>
      <StopPlaceActionBar
        stopPlace={STOP as never}
        canDelete={false}
        isModified
        onOpenTerminateDialog={vi.fn()}
        onOpenUndoDialog={vi.fn()}
        onOpenSaveDialog={vi.fn()}
        {...props}
      />
    </IntlProvider>,
  );

describe("StopPlaceActionBar save button", () => {
  test("is shown for a user who changed an editable parking only", () => {
    renderBar({ canEdit: false, canSaveParkingChanges: true });

    expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
  });

  test("is hidden when the stop is read-only and no parking changed", () => {
    renderBar({ canEdit: false, canSaveParkingChanges: false });

    expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
  });
});

describe("SaveDialog comment", () => {
  const renderDialog = (showComment: boolean) =>
    render(
      <IntlProvider locale="en" messages={enMessages}>
        <SaveDialog
          open
          handleClose={vi.fn()}
          handleConfirm={vi.fn()}
          showComment={showComment}
        />
      </IntlProvider>,
    );

  test("is shown by default", () => {
    renderDialog(true);

    expect(screen.getByLabelText(enMessages.comment)).toBeInTheDocument();
  });

  test("is hidden when only parkings changed", () => {
    renderDialog(false);

    expect(screen.queryByLabelText(enMessages.comment)).toBeNull();
  });
});
