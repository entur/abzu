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
import { configureStore } from "@reduxjs/toolkit";
import "@testing-library/jest-dom/vitest";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { IntlProvider } from "react-intl";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useLoadVersion } from "../components/modern/Dialogs/hooks/useLoadVersion";
import { SaveDialog } from "../components/modern/Dialogs/SaveDialog";
import { drawerTransform } from "../components/modern/Shared/EditorShell/editorShellMetrics";
import { EditorMinimizedFrame } from "../components/modern/Shared/EditorShell/EditorMinimizedFrame";
import {
  entityTitleFontSize,
  shouldTitleEllipsise,
} from "../components/modern/Shared/EditorShell/entityTitleSize";
import { MinimizedBar } from "../components/modern/Shared/MinimizedBar/MinimizedBar";
import { StopStatusBanner } from "../components/modern/Shared/StopStatus/StopStatusBanner";
import { UnsavedChangesGuardContext } from "../components/modern/Shared/UnsavedChangesGuard/UnsavedChangesGuardContext";
import { useSaveOrDiscardFirst } from "../components/modern/Shared/UnsavedChangesGuard/hooks/useSaveOrDiscardFirst";
import { MutationErrorCodes } from "../models/ErrorCodes";
import enMessages from "../static/lang/en.json";

type AnyRecord = Record<string, any>;

const loads = vi.hoisted(() => ({
  isRefused: false,
  requested: [] as unknown[][],
}));
vi.mock("../actions/TiamatActions.modern", () => {
  const load =
    (...request: unknown[]) =>
    async () => {
      loads.requested.push(request);
      if (loads.isRefused) throw new Error("down");
    };
  return {
    getStopPlaceAndPathLinkByVersion: load,
    getStopPlaceWithAll: load,
  };
});

const stay = () => undefined;
const leave = (action: () => void) => action();

const wrapperWith =
  (state: AnyRecord, confirmLeave: (action: () => void) => void = leave) =>
  ({ children }: PropsWithChildren) => (
    <Provider store={configureStore({ reducer: () => state })}>
      <IntlProvider locale="en" messages={enMessages}>
        <UnsavedChangesGuardContext.Provider value={confirmLeave}>
          {children}
        </UnsavedChangesGuardContext.Provider>
      </IntlProvider>
    </Provider>
  );

beforeEach(() => {
  loads.isRefused = false;
  loads.requested = [];
});

describe("title and drawer sizes", () => {
  test.each([
    [20, "1.5rem", false],
    [21, "1.3rem", false],
    [26, "1.3rem", false],
    [27, "1.1rem", true],
    [32, "1.1rem", true],
    [33, "1rem", true],
  ])("a name of %i characters gets %s", (length, size, isCut) => {
    expect(entityTitleFontSize(length)).toBe(size);
    expect(shouldTitleEllipsise(length)).toBe(isCut);
  });

  test("a closed drawer drops down on a phone and slides up on a desktop", () => {
    expect(drawerTransform(true, true)).toBe("translateY(0)");
    expect(drawerTransform(false, true)).toBe("translateY(100%)");
    expect(drawerTransform(false, false)).toBe(
      "translateY(calc(-100% + 65px))",
    );
  });
});

describe("the minimized editor", () => {
  const setPhone = (isPhone: boolean) =>
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: isPhone,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
    }));
  afterEach(() => vi.unstubAllGlobals());

  test.each([true, false])(
    "keeps the tabs and the save bar in reach (phone: %s)",
    (isPhone) => {
      setPhone(isPhone);
      render(
        <EditorMinimizedFrame isVisible>
          <MinimizedBar
            header="Header"
            tabStrip="Tabs"
            actionBar="Save bar"
            isMobile={isPhone}
          />
        </EditorMinimizedFrame>,
        { wrapper: wrapperWith({ user: {} }) },
      );
      expect(screen.getByText(/Header/)).toHaveTextContent("Tabs");
      expect(screen.getByText(/Header/)).toHaveTextContent("Save bar");
      expect(screen.getAllByRole("separator")).toHaveLength(2);
    },
  );

  test("shows nothing while the drawer is open", () => {
    setPhone(false);
    render(<EditorMinimizedFrame isVisible={false}>Bar</EditorMinimizedFrame>, {
      wrapper: wrapperWith({ user: {} }),
    });
    expect(screen.queryByText("Bar")).not.toBeInTheDocument();
  });
});

describe("useSaveOrDiscardFirst (W2)", () => {
  const reasonOn = (
    pathname: string | undefined,
    { stop = false, group = false },
  ) =>
    renderHook(() => useSaveOrDiscardFirst(), {
      wrapper: wrapperWith({
        router: { location: pathname ? { pathname } : undefined },
        stopPlace: { stopHasBeenModified: stop },
        stopPlacesGroup: { isModified: group },
      }),
    }).result.current;
  const STOP_PATH = "/stop_place/NSR:StopPlace:1";
  const GROUP_PATH = "/group/NSR:GroupOfStopPlaces:1";

  test("blocks while the open editor has unsaved changes", () => {
    expect(reasonOn(STOP_PATH, { stop: true })).toBe(
      enMessages.save_or_discard_first,
    );
    expect(reasonOn(GROUP_PATH, { group: true })).toBe(
      enMessages.save_or_discard_first,
    );
  });

  test("doesn't block when clean, or for the other editor's changes", () => {
    expect(reasonOn(STOP_PATH, {})).toBeNull();
    expect(reasonOn(STOP_PATH, { group: true })).toBeNull();
    expect(reasonOn(undefined, { stop: true })).toBeNull();
  });
});

describe("useLoadVersion (WB3, WB10)", () => {
  const setUp = (confirmLeave = leave) => {
    const onLoaded = vi.fn();
    const view = renderHook(
      ({ open }) => useLoadVersion("S1", open, onLoaded),
      { initialProps: { open: true }, wrapper: wrapperWith({}, confirmLeave) },
    );
    return { ...view, onLoaded };
  };

  test("loads the version, then reports it", async () => {
    const { result, onLoaded } = setUp();
    await act(async () => result.current.loadVersion(3));
    expect(loads.requested).toEqual([["S1", 3]]);
    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  test("loads nothing when the user stays with the unsaved changes", async () => {
    const { result, onLoaded } = setUp(stay);
    await act(async () => result.current.loadVersion(3));
    expect(loads.requested).toEqual([]);
    expect(onLoaded).not.toHaveBeenCalled();
  });

  test("a failed load says why, until the dialog is opened again", async () => {
    loads.isRefused = true;
    const { result, onLoaded, rerender } = setUp();
    await act(async () => result.current.loadVersion(3));
    expect(result.current.errorMessageId).toBe("load_version_failed");
    expect(onLoaded).not.toHaveBeenCalled();

    rerender({ open: false });
    rerender({ open: true });
    expect(result.current.errorMessageId).toBeNull();
  });
});

describe("StopStatusBanner", () => {
  const versions = [{ version: "3" }, { version: "2" }];
  const show = (stopPlace: AnyRecord, version: string, confirmLeave = leave) =>
    render(<StopStatusBanner stopPlace={stopPlace} />, {
      wrapper: wrapperWith(
        { stopPlace: { current: { ...stopPlace, version }, versions } },
        confirmLeave,
      ),
    });
  const goToCurrent = () =>
    fireEvent.click(
      screen.getByRole("button", { name: enMessages.go_to_current_version }),
    );

  test("an older version is never called expired, and leads back (F-42)", async () => {
    loads.isRefused = true;
    show({ id: "S1", hasExpired: true }, "2");
    expect(
      screen.getByText(enMessages.viewing_older_version),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(enMessages.stop_has_expired_last_version),
    ).not.toBeInTheDocument();
    goToCurrent();
    await waitFor(() => expect(loads.requested).toEqual([["S1"]]));
  });

  test("going back asks about unsaved changes first (WB3)", () => {
    show({ id: "S1" }, "2", stay);
    goToCurrent();
    expect(loads.requested).toEqual([]);
  });

  test("the current version is only marked when it has expired", () => {
    const { unmount } = show({ id: "S1", hasExpired: true }, "3");
    expect(
      screen.getByText(enMessages.stop_has_expired_last_version),
    ).toBeInTheDocument();
    unmount();
    const { container } = show({ id: "S1" }, "3");
    expect(container).toBeEmptyDOMElement();
  });
});

describe("SaveDialog (C1)", () => {
  const show = (handleConfirm: () => Promise<void>) =>
    render(
      <SaveDialog open handleClose={vi.fn()} handleConfirm={handleConfirm} />,
      {
        wrapper: wrapperWith({}),
      },
    );
  const save = () =>
    fireEvent.click(screen.getByRole("button", { name: enMessages.save }));

  test("sends the comment", async () => {
    const handleConfirm = vi.fn(async () => undefined);
    show(handleConfirm);
    fireEvent.change(screen.getByLabelText(enMessages.comment), {
      target: { value: "why" },
    });
    save();
    await waitFor(() =>
      expect(handleConfirm).toHaveBeenCalledWith({ comment: "why" }),
    );
  });

  test.each([
    [MutationErrorCodes.ERROR_PARKING, MutationErrorCodes.ERROR_PARKING],
    [new Error("down"), MutationErrorCodes.ERROR_STOP_PLACE],
  ])("a failed save stays open and names the step: %s", async (error, code) => {
    show(() => Promise.reject(error));
    save();
    const message = (enMessages as Record<string, string>)[
      `humanReadableErrorCodes.${code}`
    ];
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: enMessages.save })).toBeEnabled();
  });
});
