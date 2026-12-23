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
import { UNDO_WINDOW_MS } from "../components/modern/Dialogs/TagsDialog/hooks/useDelayedTagRemoval";
import { useTagsDialog } from "../components/modern/Dialogs/TagsDialog/hooks/useTagsDialog";

const showNotice = vi.hoisted(() => vi.fn());
vi.mock("../components/modern/Shared/Notice", () => ({
  useNotice: () => showNotice,
}));

const STOP_ID = "NSR:StopPlace:1";
const FAILED = "tag_change_failed";

const setUp = (idReference: string | undefined = STOP_ID) => {
  const server = {
    addTag: vi.fn(async (): Promise<unknown> => ({
      data: { createTag: [{}] },
    })),
    removeTag: vi.fn(async (): Promise<unknown> => ({
      data: { removeTag: { removed: true } },
    })),
    getTags: vi.fn(async () => undefined),
    findTagByName: vi.fn(async () => ({ data: { tags: [] } })),
  };
  const view = renderHook(
    ({ open }) => useTagsDialog({ open, idReference, ...server }),
    { initialProps: { open: true } },
  );
  return { ...view, server };
};

describe("useTagsDialog", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    showNotice.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  test("a chosen suggestion is added with its comment, and the form clears", async () => {
    const { result, server } = setUp();
    act(() =>
      result.current.handleChooseTag({ name: "koord", comment: "old" }),
    );
    await act(() => result.current.handleAddTag());

    expect(server.addTag).toHaveBeenCalledWith(STOP_ID, "koord", "old");
    expect(server.getTags).toHaveBeenCalledWith(STOP_ID);
    expect(result.current).toMatchObject({
      tagName: "",
      comment: "",
      searchText: "",
      errorMessageId: null,
      isLoading: false,
    });
  });

  test("a suggestion without a comment keeps the typed one", () => {
    const { result } = setUp();
    act(() => result.current.setComment("typed"));
    act(() => result.current.handleChooseTag({ name: "koord" }));
    expect(result.current.comment).toBe("typed");
  });

  test("a tag the server didn't add keeps the text and says so (WB8)", async () => {
    const { result, server } = setUp();
    server.addTag.mockResolvedValue({ data: { createTag: null } });
    act(() => result.current.handleSearchTags("koord"));
    await act(() => result.current.handleAddTag());

    expect(result.current.errorMessageId).toBe(FAILED);
    expect(result.current.tagName).toBe("koord");
    expect(server.getTags).not.toHaveBeenCalled();
  });

  test("nothing is sent without a tag name or a stop id", async () => {
    const withoutName = setUp();
    await act(() => withoutName.result.current.handleAddTag());
    expect(withoutName.server.addTag).not.toHaveBeenCalled();

    const withoutId = setUp("");
    act(() => withoutId.result.current.handleSearchTags("koord"));
    await act(() => withoutId.result.current.handleAddTag());
    act(() => withoutId.result.current.handleDeleteTag("koord"));
    await act(async () => withoutId.result.current.flushRemoval());
    expect(withoutId.server.addTag).not.toHaveBeenCalled();
    expect(withoutId.server.removeTag).not.toHaveBeenCalled();
  });

  test("a removal waits, and can be undone (F-59)", async () => {
    const { result, server } = setUp();
    act(() => result.current.handleDeleteTag("koord"));
    expect(result.current.pendingRemovalName).toBe("koord");
    act(() => result.current.undoRemoval());
    await act(() => vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS));
    expect(server.removeTag).not.toHaveBeenCalled();
  });

  test("a refused removal shows in the open dialog", async () => {
    const { result, server } = setUp();
    server.removeTag.mockResolvedValue({
      data: { removeTag: { removed: false } },
    });
    act(() => result.current.handleDeleteTag("koord"));
    await act(() => vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS));

    expect(server.removeTag).toHaveBeenCalledWith("koord", STOP_ID);
    expect(result.current.errorMessageId).toBe(FAILED);
    expect(showNotice).not.toHaveBeenCalled();
  });

  test("a removal refused after the dialog closed becomes a notice", async () => {
    const { result, server, rerender } = setUp();
    server.removeTag.mockRejectedValue(new Error("down"));
    act(() => result.current.handleDeleteTag("koord"));
    rerender({ open: false });
    await act(async () => result.current.flushRemoval());

    expect(showNotice).toHaveBeenCalledWith({
      messageId: FAILED,
      severity: "error",
    });
    expect(result.current.errorMessageId).toBeNull();
  });
});
