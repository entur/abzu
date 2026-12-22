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
import type { ComponentProps } from "react";
import { IntlProvider } from "react-intl";
import { describe, expect, test, vi } from "vitest";
import { AltNamesList } from "../components/modern/Dialogs/AltNamesDialog/components/AltNamesList";
import enMessages from "../static/lang/en.json";

const altName = (value: string, lang: string, nameType: string) => ({
  name: { value, lang },
  nameType,
});

const renderList = (
  props: Partial<ComponentProps<typeof AltNamesList>> = {},
) => {
  const handlers = { onEdit: vi.fn(), onRemove: vi.fn(), onRestore: vi.fn() };
  render(
    <IntlProvider locale="en" messages={enMessages}>
      <AltNamesList
        altNames={[altName("Stasjon", "nor", "translation")]}
        removedAltNames={[]}
        {...handlers}
        {...props}
      />
    </IntlProvider>,
  );
  return handlers;
};

describe("AltNamesList (W3)", () => {
  test("shows type, name and language, and edits the right row", () => {
    const { onEdit, onRemove } = renderList();
    expect(screen.getByText("Stasjon")).toBeInTheDocument();
    expect(
      screen.getByText(enMessages.altNamesDialog_nameTypes_translation),
    ).toBeInTheDocument();
    expect(
      screen.getByText(enMessages.altNamesDialog_languages_nor),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: enMessages.edit }));
    fireEvent.click(screen.getByRole("button", { name: enMessages.remove }));
    expect(onEdit).toHaveBeenCalledWith(0);
    expect(onRemove).toHaveBeenCalledWith(0);
  });

  test("an unknown type and language read as not assigned", () => {
    renderList({ altNames: [altName("X", "xx", "unknown")] });
    expect(screen.getAllByText(enMessages.not_assigned)).toHaveLength(2);
  });

  test("Restore gives the name's place in the saved list", () => {
    const { onRestore } = renderList({
      altNames: [],
      removedAltNames: [
        { element: altName("Station", "eng", "translation"), originalIndex: 3 },
      ],
    });
    expect(screen.getByText("Station")).toBeInTheDocument();
    expect(
      screen.queryByText(enMessages.alternative_names_no),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: enMessages.restore }));
    expect(onRestore).toHaveBeenCalledWith(3);
  });

  test("read-only rows have no buttons, removed ones included", () => {
    renderList({
      disabled: true,
      removedAltNames: [
        { element: altName("Station", "eng", "translation"), originalIndex: 0 },
      ],
    });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("says so when there are no names at all", () => {
    renderList({ altNames: [] });
    expect(
      screen.getByText(enMessages.alternative_names_no),
    ).toBeInTheDocument();
  });
});
