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

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("react-intl", () => ({
  useIntl: () => ({ formatMessage: ({ id }: { id: string }) => id }),
}));

const { default: SnackbarWrapper } =
  await import("../components/SnackbarWrapper");
const { ERROR, SUCCESS } = await import("../actions/Types");

const renderSnackbar = (status: string, errorMsg = "") => {
  const dispatch = vi.fn();
  const state = {
    snackbar: { snackbarOptions: { isOpen: true, status, errorMsg } },
  };
  const store = {
    getState: () => state,
    subscribe: () => () => {},
    dispatch,
  };
  render(
    <Provider store={store as never}>
      <SnackbarWrapper />
    </Provider>,
  );
  return dispatch;
};

describe("SnackbarWrapper", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test("an error snackbar is not dismissed by a timer", () => {
    const dispatch = renderSnackbar(ERROR, "Boom");
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(dispatch).not.toHaveBeenCalled();
  });

  test("a success snackbar is dismissed after 3 seconds", () => {
    const dispatch = renderSnackbar(SUCCESS);
    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(dispatch).toHaveBeenCalled();
  });

  test("the info button shows the error detail", () => {
    renderSnackbar(ERROR, "Boom detail");
    expect(screen.queryByText("Boom detail")).toBeNull();
    const button = screen.getByRole("button", {
      name: "snackbar_show_error_details",
    });
    expect(button.querySelector("svg")).not.toBeNull();
    fireEvent.click(button);
    expect(screen.getByText("Boom detail")).toBeTruthy();
  });
});
