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

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  CoordinatesReference,
  useCoordinatesForm,
} from "../components/modern/Dialogs/hooks/useCoordinatesForm";

const LIVE_CHECK_DELAY_MS = 300;
const INITIAL_TEXT = "59.91, 10.75";
const NEAR_TEXT = "59.9101, 10.7501";
/** About 111 km north of the stop. */
const FAR_TEXT = "60.91, 10.75";
const SWAPPED_TEXT = "10.75, 59.91";
const HALF_TYPED_TEXT = "59.9,";
const STOP: CoordinatesReference = { position: [59.91, 10.75], kind: "stop" };

interface FormOptions {
  initialText?: string;
  reference?: CoordinatesReference;
}

const renderForm = (
  { initialText, reference }: FormOptions = {
    initialText: INITIAL_TEXT,
    reference: STOP,
  },
) => {
  const onConfirm = vi.fn();
  const view = renderHook(() =>
    useCoordinatesForm(initialText, onConfirm, reference),
  );
  return { ...view, onConfirm };
};

const type = (
  result: { current: ReturnType<typeof useCoordinatesForm> },
  text: string,
) => act(() => result.current.setText(text));

const waitForLiveCheck = () =>
  act(() => vi.advanceTimersByTime(LIVE_CHECK_DELAY_MS));

describe("useCoordinatesForm (F-76, F-103, F-114)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("starts with the initial text, or empty without one", () => {
    expect(renderForm().result.current.text).toBe(INITIAL_TEXT);
    expect(renderForm({}).result.current.text).toBe("");
  });

  test("a position close to the stop confirms at once and resets", () => {
    const { result, onConfirm } = renderForm();
    type(result, NEAR_TEXT);
    act(() => result.current.confirm());
    expect(onConfirm).toHaveBeenCalledWith([59.9101, 10.7501]);
    expect(result.current.text).toBe(INITIAL_TEXT);
  });

  test("an invalid text shows its error once typing pauses", () => {
    const { result, onConfirm } = renderForm();
    type(result, HALF_TYPED_TEXT);
    expect(result.current.errorId).toBeNull();
    waitForLiveCheck();
    expect(result.current.errorId).toBe("change_coordinates_invalid");
    act(() => result.current.confirm());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test("confirming an invalid text shows the error without waiting", () => {
    const { result } = renderForm();
    type(result, "999, 999");
    act(() => result.current.confirm());
    expect(result.current.errorId).toBe("coordinates_out_of_range");
  });

  test("blank typing shows no check", () => {
    const { result } = renderForm();
    type(result, "   ");
    waitForLiveCheck();
    expect(result.current.errorId).toBeNull();
  });

  test("a far position asks first, then confirms on the next press", () => {
    const { result, onConfirm } = renderForm();
    type(result, FAR_TEXT);
    act(() => result.current.confirm());
    expect(onConfirm).not.toHaveBeenCalled();
    expect(result.current.farWarning?.distanceMeters).toBeGreaterThan(100_000);
    expect(result.current.farWarning?.swapped).toBeNull();
    act(() => result.current.confirm());
    expect(onConfirm).toHaveBeenCalledWith([60.91, 10.75]);
  });

  test("a far warning already shown while typing confirms on the first press", () => {
    const { result, onConfirm } = renderForm();
    type(result, FAR_TEXT);
    waitForLiveCheck();
    act(() => result.current.confirm());
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  test("a likely lat/lng swap is offered and applied", () => {
    const { result } = renderForm();
    type(result, SWAPPED_TEXT);
    waitForLiveCheck();
    expect(result.current.farWarning?.swapped).toEqual([59.91, 10.75]);
    act(() => result.current.applySwapped());
    expect(result.current.text).toBe("59.91, 10.75");
  });

  test("applying a swap does nothing when no swap is offered", () => {
    const { result } = renderForm();
    type(result, NEAR_TEXT);
    act(() => result.current.applySwapped());
    expect(result.current.text).toBe(NEAR_TEXT);
  });

  test("without a reference any valid position confirms at once", () => {
    const { result, onConfirm } = renderForm({ initialText: INITIAL_TEXT });
    type(result, FAR_TEXT);
    act(() => result.current.confirm());
    expect(onConfirm).toHaveBeenCalledWith([60.91, 10.75]);
  });

  test("reset goes back to the initial text and hides the checks", () => {
    const { result } = renderForm();
    type(result, HALF_TYPED_TEXT);
    act(() => result.current.confirm());
    act(() => result.current.reset());
    expect(result.current.text).toBe(INITIAL_TEXT);
    expect(result.current.errorId).toBeNull();
  });
});
