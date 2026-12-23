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
 * Apollo 4 rejects a mutation that Tiamat answers with GraphQL errors, so
 * `handleMutation` (TiamatActions.js) rejects too. It resolves with nothing
 * only when the response holds no result at all. That empty result is a
 * refusal too: this turns it into a rejection with
 * `failure`, for `.then(requireMutationResult(failure))`.
 */
export const requireMutationResult =
  (failure: unknown) =>
  <Result>(result: Result): NonNullable<Result> => {
    if (!result) throw failure;
    return result as NonNullable<Result>;
  };

interface MutationResult {
  data?: Record<string, unknown> | null;
}

/**
 * Like requireMutationResult, but also needs the mutation's own field in
 * `data` (W1): a merge or move that Tiamat answered without its result is
 * a failure, not a success. `isDone` checks the field's value when it is
 * more than "present", e.g. `{ removed: true }`.
 */
export const requireMutationData =
  (
    field: string,
    failure: unknown,
    isDone: (value: unknown) => boolean = Boolean,
  ) =>
  <Result extends MutationResult | null | undefined>(
    result: Result,
  ): NonNullable<Result> => {
    if (!result || !isDone(result.data?.[field])) throw failure;
    return result as NonNullable<Result>;
  };
