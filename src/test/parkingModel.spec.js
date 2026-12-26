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
import Parking from "../models/Parking";
import helpers from "../modelUtils/mapToQueryVariables";
import { parkingLayouts } from "../models/parkingLayout";
import { parkingPaymentProcesses } from "../models/parkingPaymentProcess";

const baseParking = (overrides = {}) => ({
  id: "NSR:Parking:1",
  name: { value: "Test parking" },
  parkingVehicleTypes: ["car"],
  parkingProperties: [],
  totalCapacity: 40,
  ...overrides,
});

describe("Parking model - layout enumeration", () => {
  test("offers only the layout values the NeTEx Nordic profile allows", () => {
    expect(parkingLayouts.slice().sort()).toEqual(
      ["multistorey", "openSpace", "roadside", "underground"].sort(),
    );
  });
});

describe("Parking model - toClient carries the facility fields", () => {
  test("carries secure and lighting", () => {
    const client = new Parking(
      baseParking({
        secure: true,
        lighting: "wellLit",
      }),
    ).toClient();

    expect(client.secure).toBe(true);
    expect(client.lighting).toBe("wellLit");
  });

  test("leaves the facility fields undefined when Tiamat holds none", () => {
    const client = new Parking(baseParking()).toClient();

    expect(client.secure).toBeUndefined();
    expect(client.lighting).toBeUndefined();
  });
});

const parkAndRideWithOnlyAllUsersSpaces = {
  id: "NSR:Parking:1",
  name: { value: "Park and ride without disabled spaces" },
  parkingVehicleTypes: ["car"],
  parkingProperties: [
    {
      spaces: [
        {
          parkingUserType: "allUsers",
          numberOfSpaces: 2049,
          numberOfSpacesWithRechargePoint: null,
        },
      ],
    },
  ],
};

const parkAndRideWithAllUserTypes = {
  id: "NSR:Parking:2",
  name: { value: "Park and ride with disabled spaces" },
  parkingVehicleTypes: ["car"],
  parkingProperties: [
    {
      spaces: [
        {
          parkingUserType: "allUsers",
          numberOfSpaces: 100,
          numberOfSpacesWithRechargePoint: 4,
        },
        { parkingUserType: "registeredDisabled", numberOfSpaces: 6 },
      ],
    },
  ],
};

const carParkingWithoutParkingProperties = {
  id: "NSR:Parking:3",
  name: { value: "Park and ride without parking properties" },
  parkingVehicleTypes: ["car"],
  totalCapacity: 40,
};

const carParkingWithoutSpaces = {
  id: "NSR:Parking:4",
  name: { value: "Park and ride without a capacity list" },
  parkingVehicleTypes: ["car"],
  totalCapacity: 12,
  parkingProperties: [{ spaces: null }],
};

const bicycleParking = {
  id: "NSR:Parking:5",
  name: { value: "Bicycle parking" },
  parkingVehicleTypes: ["pedalCycle"],
  parkingProperties: [
    { spaces: [{ parkingUserType: "allUsers", numberOfSpaces: 72 }] },
  ],
};

const entry = (fields) => ({
  parkingVehicleType: null,
  parkingUserType: null,
  parkingStayType: null,
  numberOfSpaces: null,
  numberOfSpacesWithRechargePoint: null,
  ...fields,
});

describe("Parking - models", () => {
  test("gives one capacity entry for each entry Tiamat holds", () => {
    const clientParking = new Parking(parkAndRideWithAllUserTypes).toClient();

    expect(clientParking.capacityEntries).toEqual([
      entry({
        parkingUserType: "allUsers",
        numberOfSpaces: 100,
        numberOfSpacesWithRechargePoint: 4,
      }),
      entry({ parkingUserType: "registeredDisabled", numberOfSpaces: 6 }),
    ]);
  });

  test("U1: carries the stored id of each capacity entry", () => {
    const clientParking = new Parking({
      ...parkAndRideWithAllUserTypes,
      parkingProperties: [
        {
          id: "NSR:ParkingProperties:1",
          spaces: [
            {
              id: "NSR:ParkingCapacity:10",
              parkingUserType: "allUsers",
              numberOfSpaces: 100,
            },
            {
              id: "NSR:ParkingCapacity:11",
              parkingUserType: "registeredDisabled",
              numberOfSpaces: 6,
            },
          ],
        },
      ],
    }).toClient();

    expect(clientParking.capacityEntries.map((item) => item.id)).toEqual([
      "NSR:ParkingCapacity:10",
      "NSR:ParkingCapacity:11",
    ]);
  });

  test("U6: a space without an id gives an entry without an id key", () => {
    const clientParking = new Parking(parkAndRideWithAllUserTypes).toClient();

    clientParking.capacityEntries.forEach((item) =>
      expect(item).not.toHaveProperty("id"),
    );
  });

  test("keeps a null count as null", () => {
    const clientParking = new Parking(
      parkAndRideWithOnlyAllUsersSpaces,
    ).toClient();

    expect(clientParking.capacityEntries).toEqual([
      entry({ parkingUserType: "allUsers", numberOfSpaces: 2049 }),
    ]);
  });

  test("keeps every entry that shares a user type, with its vehicle and stay type", () => {
    const clientParking = new Parking({
      ...parkAndRideWithAllUserTypes,
      parkingProperties: [
        {
          spaces: [
            {
              parkingUserType: "allUsers",
              parkingVehicleType: "car",
              parkingStayType: "longTerm",
              numberOfSpaces: 247,
            },
            {
              parkingUserType: "allUsers",
              parkingVehicleType: "motorcycle",
              numberOfSpaces: 10,
            },
          ],
        },
      ],
    }).toClient();

    expect(clientParking.capacityEntries).toEqual([
      entry({
        parkingUserType: "allUsers",
        parkingVehicleType: "car",
        parkingStayType: "longTerm",
        numberOfSpaces: 247,
      }),
      entry({
        parkingUserType: "allUsers",
        parkingVehicleType: "motorcycle",
        numberOfSpaces: 10,
      }),
    ]);
  });

  test("gives no capacity entry when there are no parking properties", () => {
    const clientParking = new Parking(
      carParkingWithoutParkingProperties,
    ).toClient();

    expect(clientParking.capacityEntries).toEqual([]);
    expect(clientParking.totalCapacity).toEqual(40);
  });

  test("gives no capacity entry when the parking properties carry no capacity list", () => {
    const clientParking = new Parking(carParkingWithoutSpaces).toClient();

    expect(clientParking.capacityEntries).toEqual([]);
  });

  test("gives no capacity entry for a parking that is not a park and ride", () => {
    const clientParking = new Parking(bicycleParking).toClient();

    expect(clientParking.parkingType).toEqual("bikeParking");
    expect(clientParking.capacityEntries).toEqual([]);
  });
});

window.config = {
  defaultLanguageCode: "nor",
};

const mockParking = (overrides = {}) => ({
  id: "NSR:Parking:1",
  name: { value: "Test parking" },
  geometry: { coordinates: [10, 60] },
  parkingVehicleTypes: ["car"],
  validBetween: {},
  totalCapacity: 10,
  accessibilityAssessment: null,
  ...overrides,
});

describe("Parking model - paymentMethods", () => {
  test("T1: toClient carries paymentMethods", () => {
    const parking = new Parking(
      mockParking({ paymentMethods: ["cash", "debitCard"] }),
    );
    expect(parking.toClient().paymentMethods).toEqual(["cash", "debitCard"]);
  });

  test("T3: a save that does not touch the field keeps the stored values", () => {
    const parking = new Parking(
      mockParking({
        paymentMethods: ["cash", "debitCard"],
        totalCapacity: 20,
      }),
    );
    const client = parking.toClient();
    expect(client.paymentMethods).toEqual(["cash", "debitCard"]);
    expect(client.totalCapacity).toBe(20);
  });
});

describe("mapParkingToVariables - paymentMethods", () => {
  test("T2: the save path sends paymentMethods", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ paymentMethods: ["cash", "debitCard"] })],
      "NSR:StopPlace:1",
    );
    expect(variables.paymentMethods).toEqual(["cash", "debitCard"]);
  });

  test("T4: an emptied list reaches Tiamat as an empty list", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ paymentMethods: [] })],
      "NSR:StopPlace:1",
    );
    expect(variables.paymentMethods).toEqual([]);
  });

  test("T5: a value the editor cannot label survives a save", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ paymentMethods: ["voucher", "cash"] })],
      "NSR:StopPlace:1",
    );
    expect(variables.paymentMethods).toEqual(["voucher", "cash"]);
  });
});

describe("mapParkingToVariables - accessibility limitations", () => {
  const limitations = (overrides = {}) => ({
    wheelchairAccess: "TRUE",
    stepFreeAccess: "FALSE",
    escalatorFreeAccess: "UNKNOWN",
    liftFreeAccess: "UNKNOWN",
    audibleSignalsAvailable: "UNKNOWN",
    visualSignsAvailable: "UNKNOWN",
    tactileGuidanceAvailable: "UNKNOWN",
    ...overrides,
  });

  test("sends UNKNOWN for an empty step-free value and keeps the others", () => {
    const [variables] = helpers.mapParkingToVariables(
      [
        mockParking({
          accessibilityAssessment: {
            limitations: limitations({ stepFreeAccess: "" }),
          },
        }),
      ],
      "NSR:StopPlace:1",
    );
    expect(variables.accessibilityAssessment.limitations).toEqual(
      limitations({ stepFreeAccess: "UNKNOWN" }),
    );
  });

  test("leaves the parking state unchanged", () => {
    const accessibilityAssessment = Object.freeze({
      limitations: Object.freeze(limitations({ stepFreeAccess: "" })),
    });
    helpers.mapParkingToVariables(
      [mockParking({ accessibilityAssessment })],
      "NSR:StopPlace:1",
    );
    expect(accessibilityAssessment.limitations.stepFreeAccess).toBe("");
  });

  test("sends no assessment when the parking has none", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking()],
      "NSR:StopPlace:1",
    );
    expect(variables.accessibilityAssessment).toBeNull();
  });
});

describe("parkingPaymentProcess model", () => {
  test("T6: offers the four NeTEx Nordic values and keeps a stored value outside them", () => {
    expect([...parkingPaymentProcesses].sort()).toEqual([
      "free",
      "payAndDisplay",
      "payByMobileDevice",
      "payByPrepaidToken",
    ]);

    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ parkingPaymentProcess: ["payByPlate"] })],
      "NSR:StopPlace:1",
    );
    expect(variables.parkingPaymentProcess).toEqual(["payByPlate"]);
  });
});

describe("mapParkingToVariables - clearing layout and lighting", () => {
  test("A1: a park-and-ride with empty layout and lighting sends null for both", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ hasFullFieldSet: true, parkingLayout: "", lighting: "" })],
      "NSR:StopPlace:1",
    );
    expect(variables).toHaveProperty("parkingLayout", null);
    expect(variables).toHaveProperty("lighting", null);
  });

  test("A1: a missing layout and lighting also send null", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ hasFullFieldSet: true })],
      "NSR:StopPlace:1",
    );
    expect(variables).toHaveProperty("parkingLayout", null);
    expect(variables).toHaveProperty("lighting", null);
  });

  test("A2: a parking without the full field set sends neither key", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ hasFullFieldSet: false, parkingLayout: null })],
      "NSR:StopPlace:1",
    );
    expect(variables).not.toHaveProperty("parkingLayout");
    expect(variables).not.toHaveProperty("lighting");
  });

  test("A3: a park-and-ride with values sends the values", () => {
    const [variables] = helpers.mapParkingToVariables(
      [
        mockParking({
          hasFullFieldSet: true,
          parkingLayout: "multistorey",
          lighting: "wellLit",
        }),
      ],
      "NSR:StopPlace:1",
    );
    expect(variables.parkingLayout).toBe("multistorey");
    expect(variables.lighting).toBe("wellLit");
  });
});

describe("Parking model - covered", () => {
  test("toClient carries covered", () => {
    const client = new Parking(mockParking({ covered: "indoors" })).toClient();
    expect(client.covered).toBe("indoors");
  });

  test("toClient leaves covered undefined when Tiamat holds none", () => {
    const client = new Parking(mockParking()).toClient();
    expect(client.covered).toBeUndefined();
  });

  test("a bicycle parking carries covered too", () => {
    const client = new Parking(
      mockParking({ parkingVehicleTypes: ["pedalCycle"], covered: "covered" }),
    ).toClient();
    expect(client.parkingType).toBe("bikeParking");
    expect(client.covered).toBe("covered");
  });
});

describe("mapParkingToVariables - covered", () => {
  test("sends covered when the client holds a value", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ covered: "mixed" })],
      "NSR:StopPlace:1",
    );
    expect(variables.covered).toBe("mixed");
  });

  test("A5a: sends null when the client holds no value", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking()],
      "NSR:StopPlace:1",
    );
    expect(variables).toHaveProperty("covered", null);
  });

  test("A5a: sends null when the editor chose Undefined", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ covered: "" })],
      "NSR:StopPlace:1",
    );
    expect(variables).toHaveProperty("covered", null);
  });

  test("keeps a stored value outside the editor list", () => {
    const [variables] = helpers.mapParkingToVariables(
      [mockParking({ covered: "unknown" })],
      "NSR:StopPlace:1",
    );
    expect(variables.covered).toBe("unknown");
  });
});
