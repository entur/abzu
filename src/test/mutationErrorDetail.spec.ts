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
import { describe, expect, test } from "vitest";
import { getMutationErrorDetail } from "../utils/mutationErrorDetail";

const serverError = (status: number, bodyText: string) =>
  new ServerError(`Response not successful: Received status code ${status}`, {
    response: new Response(bodyText, { status }),
    bodyText,
  });

describe("getMutationErrorDetail", () => {
  test("reads CombinedGraphQLErrors", () => {
    const error = new CombinedGraphQLErrors({
      errors: [{ message: "Quay is already deleted" }],
      data: null,
    });
    expect(getMutationErrorDetail(error)).toBe("Quay is already deleted");
  });

  test("reads the JSON body of a ServerError", () => {
    const error = serverError(
      403,
      JSON.stringify({ errors: [{ message: "Insufficient privileges" }] }),
    );
    expect(getMutationErrorDetail(error)).toBe("Insufficient privileges");
  });

  test("falls back to the own message when the body is not JSON", () => {
    const error = serverError(500, "<html>Bad gateway</html>");
    expect(getMutationErrorDetail(error)).toBe(error.message);
  });

  test("falls back to the own message when the body has no errors", () => {
    const error = serverError(500, JSON.stringify({ status: "fail" }));
    expect(getMutationErrorDetail(error)).toBe(error.message);
  });

  test("reads an array of messages", () => {
    expect(getMutationErrorDetail([{ message: "Something went wrong" }])).toBe(
      "Something went wrong",
    );
  });

  test("reads the message of any other Error", () => {
    expect(getMutationErrorDetail(new TypeError("Failed to fetch"))).toBe(
      "Failed to fetch",
    );
  });

  test("removes the graphql-java prefix only when the text starts with it", () => {
    const prefixed = new CombinedGraphQLErrors({
      errors: [
        {
          message:
            "Exception while fetching data (/mutateStopPlace) : Cannot delete quay",
        },
      ],
    });
    expect(getMutationErrorDetail(prefixed)).toBe("Cannot delete quay");
    expect(
      getMutationErrorDetail([
        { message: "Note: Exception while fetching data (/x) : kept" },
      ]),
    ).toBe("Note: Exception while fetching data (/x) : kept");
  });

  test("joins several messages with a line break", () => {
    const error = new CombinedGraphQLErrors({
      errors: [{ message: "First" }, { message: "Second" }],
    });
    expect(getMutationErrorDetail(error)).toBe("First\nSecond");
  });

  test("returns null when there is nothing to show", () => {
    expect(getMutationErrorDetail(undefined)).toBeNull();
    expect(getMutationErrorDetail(null)).toBeNull();
    expect(getMutationErrorDetail("ERROR_STOP_PLACE")).toBeNull();
    expect(getMutationErrorDetail([])).toBeNull();
  });
});
