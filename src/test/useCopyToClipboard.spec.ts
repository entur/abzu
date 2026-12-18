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

const COPIED_FEEDBACK_MS = 1500;
const FAILED_FEEDBACK_MS = 4000;
const STOP_ID = "NSR:StopPlace:1";

const copyToClipboard = vi.fn<(text: string) => Promise<boolean>>();

vi.mock("../components/modern/Shared/clipboard/copyToClipboard", () => ({
  copyToClipboard: (text: string) => copyToClipboard(text),
}));

const { useCopyToClipboard } =
  await import("../components/modern/Shared/clipboard/useCopyToClipboard");

const copy = async (
  result: { current: ReturnType<typeof useCopyToClipboard> },
  text: string,
) => {
  await act(async () => {
    result.current.copy(text);
  });
};

describe("useCopyToClipboard (F-44)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    copyToClipboard.mockReset();
  });

  afterEach(() => vi.useRealTimers());

  test("shows copied for a moment, then goes back to idle", async () => {
    copyToClipboard.mockResolvedValue(true);
    const { result } = renderHook(() => useCopyToClipboard());
    expect(result.current.status).toBe("idle");

    await copy(result, STOP_ID);
    expect(copyToClipboard).toHaveBeenCalledWith(STOP_ID);
    expect(result.current.status).toBe("copied");

    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS));
    expect(result.current.status).toBe("idle");
  });

  test("a failed copy shows failed for longer", async () => {
    copyToClipboard.mockResolvedValue(false);
    const { result } = renderHook(() => useCopyToClipboard());

    await copy(result, STOP_ID);
    expect(result.current.status).toBe("failed");

    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS));
    expect(result.current.status).toBe("failed");
    act(() => vi.advanceTimersByTime(FAILED_FEEDBACK_MS));
    expect(result.current.status).toBe("idle");
  });

  test("a second copy restarts the timer", async () => {
    copyToClipboard.mockResolvedValue(true);
    const { result } = renderHook(() => useCopyToClipboard());

    await copy(result, STOP_ID);
    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1));
    await copy(result, STOP_ID);
    act(() => vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1));
    expect(result.current.status).toBe("copied");
  });

  test("unmounting clears a pending timer", async () => {
    copyToClipboard.mockResolvedValue(true);
    const { result, unmount } = renderHook(() => useCopyToClipboard());

    await copy(result, STOP_ID);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
