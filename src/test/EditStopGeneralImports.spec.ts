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

import { describe, expect, test } from "vitest";
import source from "../components/EditStopPage/EditStopGeneral.jsx?raw";

// Mounting the legacy stop page needs a large store. This guard checks the
// cause of the defect directly: an identifier used without an import throws a
// ReferenceError inside the save error handler.
describe("EditStopGeneral", () => {
  test("imports every MutationErrorCodes it uses", () => {
    expect(source).toContain("MutationErrorCodes.");
    expect(source).toMatch(
      /import\s*\{[^}]*\bMutationErrorCodes\b[^}]*\}\s*from\s*"[^"]*models\/ErrorCodes"/,
    );
  });
});
