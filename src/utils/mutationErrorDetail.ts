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

const MESSAGE_SEPARATOR = "\n";

/** graphql-java starts a data fetcher failure with this text. */
const DATA_FETCHER_PREFIX = /^Exception while fetching data \([^)]*\) : /;

interface ErrorWithMessage {
  message?: unknown;
}

interface ErrorShape {
  errors?: unknown;
  bodyText?: unknown;
  message?: unknown;
}

const messagesOf = (errors: unknown): string[] => {
  if (!Array.isArray(errors)) return [];
  return errors
    .map((entry) => (entry as ErrorWithMessage | null)?.message)
    .filter(
      (message): message is string =>
        typeof message === "string" && message.trim() !== "",
    );
};

const messagesFromBody = (bodyText: unknown): string[] => {
  if (typeof bodyText !== "string") return [];
  try {
    const body = JSON.parse(bodyText) as ErrorShape | null;
    return messagesOf(body?.errors);
  } catch {
    return [];
  }
};

const ownMessage = (error: ErrorShape): string[] =>
  typeof error.message === "string" && error.message.trim() !== ""
    ? [error.message]
    : [];

const collectMessages = (error: unknown): string[] => {
  if (Array.isArray(error)) return messagesOf(error);
  if (!error || typeof error !== "object") return [];
  const shape = error as ErrorShape;
  const fromErrors = messagesOf(shape.errors);
  if (fromErrors.length > 0) return fromErrors;
  const fromBody = messagesFromBody(shape.bodyText);
  if (fromBody.length > 0) return fromBody;
  return ownMessage(shape);
};

/**
 * The readable message of a failed GraphQL call, or null when there is none.
 * Reads Apollo's CombinedGraphQLErrors, its ServerError (the JSON in the
 * response body), a plain array of `{ message }` and any other Error.
 * The result is plain text and must never be rendered as HTML.
 */
export const getMutationErrorDetail = (error: unknown): string | null => {
  const messages = collectMessages(error).map((message) =>
    message.replace(DATA_FETCHER_PREFIX, ""),
  );
  return messages.length > 0 ? messages.join(MESSAGE_SEPARATOR) : null;
};
