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

import { CombinedGraphQLErrors, ServerError } from "@apollo/client";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";

vi.mock("react-intl", () => ({
  useIntl: () => ({ formatMessage: ({ id }: { id: string }) => id }),
}));

const { SaveDialog } = await import("../components/modern/Dialogs/SaveDialog");

const CODE_MESSAGE_ID = "humanReadableErrorCodes.ERROR_STOP_PLACE";

const saveWith = (rejection: unknown) => {
  const { container } = render(
    <SaveDialog
      open
      handleClose={vi.fn()}
      handleConfirm={() => Promise.reject(rejection)}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "save" }));
  return container;
};

describe("SaveDialog failure", () => {
  test("shows the headline and Tiamat's message", async () => {
    const cause = new CombinedGraphQLErrors({
      errors: [{ message: "Quay is already deleted" }],
      data: null,
    });
    saveWith({ code: "ERROR_STOP_PLACE", cause });

    expect(await screen.findByText(CODE_MESSAGE_ID)).toBeTruthy();
    expect(screen.getByText("Quay is already deleted")).toBeTruthy();
  });

  test("shows the missing-rights headline for a 403", async () => {
    const bodyText = JSON.stringify({
      errors: [{ message: "Insufficient privileges for operation" }],
    });
    const cause = new ServerError("Response not successful", {
      response: new Response(bodyText, { status: 403 }),
      bodyText,
    });
    saveWith({ code: "ERROR_STOP_PLACE", cause });

    expect(
      await screen.findByText("error_insufficient_privileges"),
    ).toBeTruthy();
    expect(
      screen.getByText("Insufficient privileges for operation"),
    ).toBeTruthy();
    expect(screen.queryByText(CODE_MESSAGE_ID)).toBeNull();
  });

  test("shows no detail line for a bare error code", async () => {
    const container = saveWith("ERROR_STOP_PLACE");

    expect(await screen.findByText(CODE_MESSAGE_ID)).toBeTruthy();
    expect(
      container.ownerDocument.querySelectorAll(".MuiAlert-message [lang]"),
    ).toHaveLength(0);
  });
});
