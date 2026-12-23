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

/**
 * What a failed modern save rejects with: the MutationErrorCodes value that
 * names the failed step, and the original error that carries Tiamat's message.
 */
export interface SaveFailure {
  code: string;
  cause?: unknown;
}

export const isSaveFailure = (value: unknown): value is SaveFailure =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as SaveFailure).code === "string";

/** Builds the catch handler that rejects with a SaveFailure. */
export const failWith = (code: string) => (cause: unknown) => {
  throw { code, cause } satisfies SaveFailure;
};
