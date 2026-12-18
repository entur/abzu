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

import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { IntlProvider } from "react-intl";
import { describe, expect, test, vi } from "vitest";
import { ActionDialog } from "../components/modern/Dialogs/ActionDialog";
import { NoticeProvider, useNotice } from "../components/modern/Shared/Notice";
import { requireMutationData } from "../components/modern/Shared/requireMutationResult";
import enMessages from "../static/lang/en.json";

const withIntl = (node: React.ReactNode) => (
  <IntlProvider locale="en" messages={enMessages}>
    {node}
  </IntlProvider>
);

const renderActionDialog = (
  onConfirm: () => Promise<unknown>,
  { destructive = false } = {},
) => {
  const onClose = vi.fn();
  render(
    withIntl(
      <ActionDialog
        open
        title="Delete group"
        onClose={onClose}
        confirmLabel="Delete"
        onConfirm={onConfirm}
        destructive={destructive}
        failureMessageId="delete_group_failed"
      >
        Are you sure?
      </ActionDialog>,
    ),
  );
  return { onClose };
};

/* C1 / W1: one action dialog for every action. */
describe("ActionDialog", () => {
  test("ignores Cancel, × and Escape while the action runs", async () => {
    let finish: () => void = () => undefined;
    const { onClose } = renderActionDialog(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(
      screen.getByRole("button", { name: enMessages.cancel }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: enMessages.close }),
    ).toBeDisabled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => finish());
    fireEvent.click(screen.getByRole("button", { name: enMessages.cancel }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("shows a failed action inside the dialog", async () => {
    renderActionDialog(() => Promise.reject(new Error("refused")));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      enMessages.delete_group_failed,
    );
  });

  test("makes the confirm red only for a destructive action", () => {
    renderActionDialog(() => Promise.resolve(), { destructive: true });
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(
      "MuiButton-colorError",
    );
  });

  test("keeps the confirm primary otherwise", () => {
    renderActionDialog(() => Promise.resolve());
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(
      "MuiButton-colorPrimary",
    );
  });
});

const NoticeButton = () => {
  const showNotice = useNotice();
  return (
    <button
      type="button"
      onClick={() =>
        showNotice({ messageId: "notice_saved", severity: "success" })
      }
    >
      save
    </button>
  );
};

/* C2: one notice channel. */
describe("NoticeProvider", () => {
  test("shows the notice's message", () => {
    render(
      withIntl(
        <NoticeProvider>
          <NoticeButton />
        </NoticeProvider>,
      ),
    );
    fireEvent.click(screen.getByRole("button", { name: "save" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      enMessages.notice_saved,
    );
  });
});

/* W1: a mutation answered without its result is a failure. */
describe("requireMutationData", () => {
  const failure = new Error("not merged");
  const requireMerged = requireMutationData("mergeQuays", failure);

  test("passes a result that carries the field", () => {
    const result = { data: { mergeQuays: { id: "NSR:StopPlace:1" } } };
    expect(requireMerged(result)).toBe(result);
  });

  test("rejects a missing result or field", () => {
    expect(() => requireMerged(undefined)).toThrow(failure);
    expect(() => requireMerged({ data: { mergeQuays: null } })).toThrow(
      failure,
    );
  });

  test("uses isDone for a field that says whether it worked", () => {
    const requireRemoved = requireMutationData(
      "removeTag",
      failure,
      (value) => (value as { removed?: boolean } | null)?.removed === true,
    );
    expect(() =>
      requireRemoved({ data: { removeTag: { removed: false } } }),
    ).toThrow(failure);
  });
});
