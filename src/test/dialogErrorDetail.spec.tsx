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

import { CombinedGraphQLErrors } from "@apollo/client";
import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

vi.mock("react-intl", () => ({
  useIntl: () => ({ formatMessage: ({ id }: { id: string }) => id }),
}));

const { useDialogMutation } =
  await import("../components/modern/Dialogs/hooks/useDialogMutation");
const { DialogErrorAlert } =
  await import("../components/modern/Dialogs/DialogErrorAlert");

const FALLBACK_ID = "merge_stop_failed";

describe("useDialogMutation", () => {
  test("keeps Tiamat's message of the last failure and clears it on reset", async () => {
    const error = new CombinedGraphQLErrors({
      errors: [{ message: "Cannot merge a terminated stop" }],
      data: null,
    });
    const { result } = renderHook(() => useDialogMutation(FALLBACK_ID));

    let succeeded = true;
    await act(async () => {
      succeeded = await result.current.run(() => Promise.reject(error));
    });

    expect(succeeded).toBe(false);
    expect(result.current.errorMessageId).toBe(FALLBACK_ID);
    expect(result.current.errorDetail).toBe("Cannot merge a terminated stop");

    act(() => result.current.resetError());
    expect(result.current.errorDetail).toBeNull();
  });

  test("reads Tiamat's message from the cause of a SaveFailure", async () => {
    const cause = new CombinedGraphQLErrors({
      errors: [{ message: "Quay is already deleted" }],
      data: null,
    });
    const { result } = renderHook(() =>
      useDialogMutation(FALLBACK_ID, () => "code_message"),
    );

    await act(async () => {
      await result.current.run(() =>
        Promise.reject({ code: "ERROR_STOP_PLACE", cause }),
      );
    });

    expect(result.current.errorMessageId).toBe("code_message");
    expect(result.current.errorDetail).toBe("Quay is already deleted");
  });
});

describe("DialogErrorAlert", () => {
  test("shows the detail below the headline", () => {
    render(<DialogErrorAlert messageId={FALLBACK_ID} detail="<b>raw</b>" />);

    expect(screen.getByText(FALLBACK_ID)).toBeTruthy();
    expect(screen.getByText("<b>raw</b>")).toBeTruthy();
  });

  test("renders the headline as the alert title and marks the detail as English", () => {
    const { container } = render(
      <DialogErrorAlert messageId={FALLBACK_ID} detail="Stop is terminated" />,
    );

    const title = container.querySelector(".MuiAlertTitle-root");
    expect(title?.textContent).toBe(FALLBACK_ID);
    expect(screen.getByText("Stop is terminated").getAttribute("lang")).toBe(
      "en",
    );
  });

  test("shows nothing without a message id", () => {
    const { container } = render(
      <DialogErrorAlert messageId={null} detail="ignored" />,
    );
    expect(container.textContent).toBe("");
  });
});
