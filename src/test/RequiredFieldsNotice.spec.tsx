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
import { render, screen } from "@testing-library/react";
import { IntlProvider } from "react-intl";
import { describe, expect, test } from "vitest";
import { ConfirmDialog } from "../components/modern/Dialogs/ConfirmDialog";
import { MissingRequiredFields } from "../components/modern/EditStopPage/components/MissingRequiredFields";
import enMessages from "../static/lang/en.json";

const renderDialog = (cancelText?: string) =>
  render(
    <IntlProvider locale="en" messages={enMessages}>
      <ConfirmDialog
        open
        title={enMessages.required_fields_missing_title}
        body={enMessages.required_fields_missing_body}
        confirmText={enMessages.close}
        cancelText={cancelText}
        onConfirm={() => undefined}
        onClose={() => undefined}
        additionalContent={
          <MissingRequiredFields
            stopPlace={{ name: " ", stopPlaceType: null }}
          />
        }
      />
    </IntlProvider>,
  );

/* EB: the required-fields notice rendered an empty Cancel button, and its
   sentence ended in a colon with nothing after it. */
describe("required fields notice", () => {
  test("shows no Cancel button when no cancel text is given", () => {
    renderDialog();
    const dialog = screen.getByRole("dialog");
    const actionButtons = Array.from(dialog.querySelectorAll("button")).filter(
      (button) => !button.getAttribute("aria-label"),
    );
    expect(actionButtons.map((button) => button.textContent)).toEqual([
      enMessages.close,
    ]);
  });

  test("still shows Cancel when cancel text is given", () => {
    renderDialog(enMessages.cancel);
    expect(
      screen.getByRole("button", { name: enMessages.cancel }),
    ).toBeInTheDocument();
  });

  test("lists the missing fields after the sentence", () => {
    renderDialog();
    const items = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(items).toEqual([enMessages.name, enMessages.stopPlaceType]);
  });

  test("lists only what is missing", () => {
    render(
      <IntlProvider locale="en" messages={enMessages}>
        <MissingRequiredFields
          stopPlace={{ name: "Sjøstrand skole", stopPlaceType: null }}
        />
      </IntlProvider>,
    );
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual([enMessages.stopPlaceType]);
  });
});
