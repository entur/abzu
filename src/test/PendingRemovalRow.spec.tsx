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
import { fireEvent, render, screen } from "@testing-library/react";
import { IntlProvider } from "react-intl";
import { describe, expect, test, vi } from "vitest";
import { PendingRemovalRow } from "../components/modern/Shared/ElementStatus";
import enMessages from "../static/lang/en.json";

const renderRow = (
  props: Partial<React.ComponentProps<typeof PendingRemovalRow>> = {},
) =>
  render(
    <IntlProvider locale="en" messages={enMessages}>
      <PendingRemovalRow {...props}>Quay 1</PendingRemovalRow>
    </IntlProvider>,
  );

/* W3, W-D1: a staged removal stays listed, with Restore and no confirm. */
describe("PendingRemovalRow", () => {
  test("shows the removed element with the removed-on-save chip", () => {
    renderRow();
    expect(screen.getByText("Quay 1")).toBeInTheDocument();
    expect(
      screen.getByText(enMessages.element_status_deleted),
    ).toBeInTheDocument();
  });

  test("Restore calls onRestore", () => {
    const onRestore = vi.fn();
    renderRow({ onRestore });
    fireEvent.click(screen.getByRole("button", { name: enMessages.restore }));
    expect(onRestore).toHaveBeenCalledTimes(1);
  });

  test("read-only rows have no Restore", () => {
    renderRow();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("shows the consequence under the row", () => {
    renderRow({ consequence: <span>Still used by journeys</span> });
    expect(screen.getByText("Still used by journeys")).toBeInTheDocument();
  });
});
