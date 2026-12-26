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

import moment from "moment";
import {
  AccessibilityLimitationType,
  defaultLimitations,
} from "../models/AccessibilityLimitation";
import { availabilityConditionToInput } from "../models/availabilityCondition";
import PARKING_USER_TYPE from "../models/parkingUserType";
import {
  netexifyBoardingPositions,
  netexifyPlaceEquipment,
} from "../models/stopPlaceUtils";
import { netexifyLocalServices } from "./localServicesHelpers";

const helpers = {};

helpers.mapQuayToVariables = (quay) => {
  let quayVariables = {
    id: quay.id,
    geometry: null,
    compassBearing: quay.compassBearing,
    publicCode: quay.publicCode,
    accessibilityAssessment: formatAccessibilityAssessments(
      quay.accessibilityAssessment,
    ),
    keyValues: quay.keyValues,
    placeEquipments: netexifyPlaceEquipment(quay.placeEquipments),
    facilities: quay.facilities,
    lighting: quay.lighting || null,
    covered: quay.covered || null,
    platformHeight: quay.platformHeight ?? null,
    length: quay.length ?? null,
    width: quay.width ?? null,
    description: quay.description
      ? createEmbeddableMultilingualString(quay.description)
      : null,
  };

  quayVariables.privateCode = {
    value: quay.privateCode || "",
  };

  if (quay.location) {
    quayVariables.geometry = {
      coordinates: [quay.location[1], quay.location[0]],
      type: "Point",
    };
  }

  if (quay.boardingPositions) {
    quayVariables.boardingPositions = netexifyBoardingPositions(
      quay.boardingPositions,
    );
  }

  helpers.removeTypeNameRecursively(quayVariables);
  return quayVariables;
};

helpers.getFullUTCString = (time, date) => {
  const timeString = moment(time).utc().format("HH:mm:ss");
  // Do not format this to UTC in order to retain correct date, 2017-09-1500:02+GMT will be 2017-08... in UTC
  const dateString = moment(date).format("YYYY-MM-DD");
  return (
    moment(`${dateString} ${timeString}`)
      .format("YYYY-MM-DDTHH:mm:ss.SSS")
      .toString() + "Z"
  );
};

helpers.mapGroupOfStopPlaceToVariables = (groupOfStopPlace) => {
  const variables = {
    id: groupOfStopPlace.id,
    name: createEmbeddableMultilingualString(groupOfStopPlace.name),
    description: createEmbeddableMultilingualString(
      groupOfStopPlace.description,
    ),
    members: groupOfStopPlace.members.map((member) => ({
      ref: member.id,
    })),
  };

  if (groupOfStopPlace.purposeOfGrouping) {
    variables.purposeOfGrouping = {
      ref: groupOfStopPlace.purposeOfGrouping.id,
    };
  }

  return variables;
};

helpers.mapChildStopToVariables = (original, userInput) => {
  const stop = JSON.parse(JSON.stringify(original));

  const child = helpers.mapDeepStopToVariables(original, null);

  let variables = {
    id: stop.parentStop.id,
    children: [child],
    name: createEmbeddableMultilingualString(stop.parentStop.name),
  };

  if (stop.parentStop.location) {
    variables.coordinates = [
      stop.parentStop.location[1],
      stop.parentStop.location[0],
    ];
  }

  if (userInput) {
    const { comment } = userInput;

    variables.versionComment = comment;
  }
  helpers.removeTypeNameRecursively(variables);
  return variables;
};

helpers.mapParentStopToVariables = (original, userInput) => {
  const stop = JSON.parse(JSON.stringify(original));
  const children = stop.children.map((child) =>
    helpers.mapDeepStopToVariables(child, null),
  );

  let parentStopVariables = {
    name: createEmbeddableMultilingualString(stop.name),
    description: stop.description
      ? createEmbeddableMultilingualString(stop.description)
      : null,
    alternativeNames: stop.alternativeNames || null,
    children: children,
    url: stop.url,
    postalAddress: createPostalAddress(stop),
  };

  if (stop.id) {
    parentStopVariables.id = stop.id;
  } else {
    parentStopVariables.stopPlaceIds = stop.children.map((child) => child.id);
  }
  if (stop.location) {
    parentStopVariables.coordinates = [stop.location[1], stop.location[0]];
  }

  if (userInput) {
    const { comment } = userInput;

    parentStopVariables.versionComment = comment;
  }
  helpers.removeTypeNameRecursively(parentStopVariables);
  return parentStopVariables;
};

const createEmbeddableMultilingualString = (string) => ({
  value: string || "",
  lang: window.config.defaultLanguageCode,
});

const createPostalAddress = (stop) => {
  const addressLine1 = stop.postalAddressAddressLine1;
  const town = stop.postalAddressTown;
  const postCode = stop.postalAddressPostCode;
  // Return null if all the fields are undefined, null, or empty string
  if (!addressLine1 && !town && !postCode) {
    return null;
  }
  return {
    addressLine1: createEmbeddableMultilingualString(addressLine1),
    town: createEmbeddableMultilingualString(town),
    postCode: postCode,
  };
};

// Maps UI stopPlaceType to backend stopPlaceType
// Some stop types in the UI need to be mapped to different types in the backend
const mapStopPlaceTypeForBackend = (stopPlaceType) => {
  const stopPlaceTypeMapping = {
    funicular: "other",
  };
  return stopPlaceTypeMapping[stopPlaceType] || stopPlaceType;
};

// properly maps object when Object is used as InputObject and not shallow variables for query
helpers.mapDeepStopToVariables = (original) => {
  let stopPlace = helpers.mapStopToVariables(original, null);

  if (stopPlace.coordinates) {
    stopPlace.geometry = {
      coordinates: stopPlace.coordinates.slice(),
      type: "Point",
    };
    delete stopPlace.coordinates;
  }
  return stopPlace;
};

helpers.removeTypeNameRecursively = (variablesObject) => {
  for (var property in variablesObject) {
    if (property === "__typename") delete variablesObject[property];
    else if (typeof variablesObject[property] === "object")
      helpers.removeTypeNameRecursively(variablesObject[property]);
  }
};

helpers.mapStopToVariables = (original, userInput) => {
  const stop = JSON.parse(JSON.stringify(original));
  let stopVariables = {
    id: stop.id,
    name: createEmbeddableMultilingualString(stop.name),
    publicCode: stop.publicCode,
    description: stop.description
      ? createEmbeddableMultilingualString(stop.description)
      : null,
    stopPlaceType: mapStopPlaceTypeForBackend(stop.stopPlaceType),
    quays: stop.quays.map((quay) => helpers.mapQuayToVariables(quay)),
    accessibilityAssessment: formatAccessibilityAssessments(
      stop.accessibilityAssessment,
    ),
    keyValues: stop.keyValues,
    placeEquipments: netexifyPlaceEquipment(stop.placeEquipments),
    localServices: netexifyLocalServices(stop.localServices),
    facilities: stop.facilities,
    alternativeNames: stop.alternativeNames,
    weighting: stop.weighting,
    // "" is not a SubmodeType value; Tiamat rejects it with HTTP 400 (F-19).
    submode: stop.submode || null,
    transportMode: stop.transportMode,
    tariffZones: (stop.tariffZones || []).map((tz) => ({
      ref: tz.id,
    })),
    adjacentSites: stop.adjacentSites,
    url: stop.url,
    postalAddress: createPostalAddress(stop),
  };

  stopVariables.privateCode = {
    value: stop.privateCode || "",
  };

  if (userInput) {
    const { comment } = userInput;
    stopVariables.versionComment = comment;
  }

  if (stop.location) {
    stopVariables.coordinates = [stop.location[1], stop.location[0]];
  }
  helpers.removeTypeNameRecursively(stopVariables);
  return stopVariables;
};

helpers.mapPathLinkToVariables = (pathLinks) => {
  return pathLinks.map((source) => {
    let pathLink = JSON.parse(JSON.stringify(source));

    // TODO : Move these to stripRedundantFields, write test for this

    if (pathLink.from && pathLink.from.placeRef) {
      if (pathLink.from.placeRef.addressablePlace) {
        delete pathLink.from.placeRef.addressablePlace;
      }
    }

    if (pathLink.to && pathLink.to.placeRef) {
      if (pathLink.to.placeRef.addressablePlace) {
        delete pathLink.to.placeRef.addressablePlace;
      }
    }

    pathLink.transferDuration = {
      defaultDuration: source.estimate,
    };

    if (pathLink.inBetween && pathLink.inBetween.length) {
      pathLink.geometry = {
        type: "LineString",
        coordinates: pathLink.inBetween.map((latlng) => latlng.reverse()),
      };
    }
    helpers.removeTypeNameRecursively(pathLink);
    return stripRedundantFields(pathLink);
  });
};

helpers.capacityForAllUsers = (totalCapacity, existingProperties) => {
  // Number(null) is 0. Return a missing total unchanged so that the merge
  // keeps the stored entry instead of writing 0 into it.
  if (totalCapacity === null || totalCapacity === undefined) {
    return totalCapacity;
  }

  const total = Number(totalCapacity);

  if (isNaN(total)) {
    return totalCapacity;
  }

  // Subtract every entry except the one mergeParkingSpaces writes into. That
  // is the first allUsers entry. A second allUsers entry is also an entry the
  // editor does not show.
  const spaces = existingProperties?.[0]?.spaces || [];
  const targetIndex = spaces.findIndex(
    (space) => space.parkingUserType === PARKING_USER_TYPE.ALL_USERS,
  );
  const otherSpaces = spaces.filter((_, index) => index !== targetIndex);
  const otherTotal = otherSpaces.reduce(
    (sum, space) => sum + (Number(space.numberOfSpaces) || 0),
    0,
  );

  return Math.max(total - otherTotal, 0);
};

helpers.mergeParkingSpaces = (existingProperties, updates) => {
  const properties = (existingProperties || []).map((property) => ({
    ...property,
    spaces: (property.spaces || []).map((space) => ({ ...space })),
  }));

  if (!properties.length) {
    properties.push({ spaces: [] });
  }

  const spaces = properties[0].spaces;

  updates.forEach((update) => {
    const { parkingUserType, ...values } = update;
    const changes = Object.entries(values).filter(
      ([, value]) => value !== undefined && value !== null,
    );
    const index = spaces.findIndex(
      (space) => space.parkingUserType === parkingUserType,
    );

    if (index === -1) {
      // Do not create an entry that would carry no value at all.
      if (!changes.length) {
        return;
      }
      spaces.push({ parkingUserType, ...Object.fromEntries(changes) });
      return;
    }

    changes.forEach(([key, value]) => {
      spaces[index][key] = value;
    });
  });

  return properties;
};

// A stored row stays even when it holds no count. A row the editor added and
// left without a count is dropped, as it carries no value.
helpers.keptCapacityEntries = (capacityEntries) =>
  capacityEntries.filter(
    (entry) =>
      !(
        entry.isNew === true &&
        helpers.toCount(entry.numberOfSpaces) === null &&
        helpers.toCount(entry.numberOfSpacesWithRechargePoint) === null
      ),
  );

// NeTEx requires at least one capacity in the spaces of a parking properties
// group, and Tiamat's export fails on an empty one. So a save leaves out each
// group without spaces. Tiamat keeps only the groups a save sends, so a group
// left out is removed, and an empty list removes every stored group.
helpers.withoutEmptySpaceGroups = (properties) =>
  properties.filter((group) => group.spaces?.length > 0);

// Tiamat replaces every stored entry with the entries a save sends. So send
// each row the editor keeps, in order, and keep every field of the row.
helpers.capacityEntriesToProperties = (capacityEntries, existingProperties) => {
  const [first, ...rest] = existingProperties?.length
    ? existingProperties
    : [{}];
  const spaces = helpers.keptCapacityEntries(capacityEntries).map((entry) => ({
    // A row without a stored id is new, so it is sent without an id key.
    ...(entry.id ? { id: entry.id } : {}),
    parkingVehicleType: entry.parkingVehicleType ?? null,
    parkingUserType: entry.parkingUserType ?? null,
    parkingStayType: entry.parkingStayType ?? null,
    numberOfSpaces: helpers.toCount(entry.numberOfSpaces),
    numberOfSpacesWithRechargePoint: helpers.toCount(
      entry.numberOfSpacesWithRechargePoint,
    ),
  }));

  return [{ ...first, spaces }, ...rest];
};

helpers.toCount = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const count = Number(value);

  return isNaN(count) ? null : count;
};

helpers.cycleStorageToInput = (entry) => {
  const input = {};

  if (entry.id) {
    input.id = entry.id;
  }

  if (entry.cycleStorageType) {
    input.cycleStorageType = entry.cycleStorageType;
  }

  const numberOfSpaces = helpers.toCount(entry.numberOfSpaces);

  if (numberOfSpaces !== null) {
    input.numberOfSpaces = numberOfSpaces;
  }

  return input;
};

// Every kind that holds an entry goes back as it came, with its ids, so the
// replace keeps it. Cycle storage always goes, even when empty, because an
// empty list is how the editor removes the last entry.
helpers.placeEquipmentsToInput = (placeEquipments) => {
  const { id, cycleStorageEquipment, ...kinds } = JSON.parse(
    JSON.stringify(placeEquipments),
  );
  const input = {};

  if (id) {
    input.id = id;
  }

  Object.entries(kinds).forEach(([kind, entries]) => {
    if (Array.isArray(entries) && entries.length > 0) {
      input[kind] = entries;
    }
  });

  input.cycleStorageEquipment = (cycleStorageEquipment || []).map(
    helpers.cycleStorageToInput,
  );

  return input;
};

helpers.mapParkingToVariables = (parkingArr, parentRef) => {
  return parkingArr.map((source) => {
    let parking = {
      totalCapacity: Number(source.totalCapacity) || 0,
      parentSiteRef: parentRef,
      parkingVehicleTypes: source.parkingVehicleTypes,
      validBetween: source.validBetween,
    };

    // The ValidBetween input requires a from date. Omitting it keeps the stored validity.
    if (source.validBetween && !source.validBetween.fromDate) {
      delete parking.validBetween;
    }

    if (source.id) {
      parking.id = source.id;
    }

    // An empty value is sent as null so that Tiamat clears the stored value.
    // Only the full field set shows layout and lighting, so a reduced parking
    // sends neither and keeps what Tiamat stores.
    if (source.hasFullFieldSet) {
      parking.parkingLayout = source.parkingLayout || null;
      parking.lighting = source.lighting || null;
    }

    if (source.parkingPaymentProcess) {
      parking.parkingPaymentProcess = source.parkingPaymentProcess;
    }

    if (source.paymentMethods) {
      parking.paymentMethods = source.paymentMethods;
    }

    if (source.rechargingAvailable !== undefined) {
      parking.rechargingAvailable = source.rechargingAvailable;
    }

    if (source.secure !== undefined && source.secure !== null) {
      parking.secure = source.secure;
    }

    // An empty value is sent as null so that Tiamat clears the stored value.
    parking.covered = source.covered || null;

    // Tiamat stores an empty string as a reference, so a blank value is not
    // sent as it is.
    const organisationRef =
      typeof source.organisationRef === "string"
        ? source.organisationRef.trim()
        : "";
    // A blank reference is sent as null so that Tiamat clears the stored value.
    parking.organisationRef = organisationRef || null;

    const capacityEntries = source.capacityEntries || [];
    const hasStoredGroups = (source.parkingProperties?.length ?? 0) > 0;

    // Without a kept row and without a stored group, the save has nothing to
    // replace, so Tiamat keeps the stored total. A stored group is sent back
    // even when its spaces are empty, so that the save removes it.
    if (
      source.hasFullFieldSet &&
      (helpers.keptCapacityEntries(capacityEntries).length > 0 ||
        hasStoredGroups)
    ) {
      parking.parkingProperties = helpers.withoutEmptySpaceGroups(
        helpers.capacityEntriesToProperties(
          capacityEntries,
          source.parkingProperties,
        ),
      );
    } else if (source.hasFullFieldSet === false) {
      // The bicycle editor edits one "capacity" number, and it shows the value
      // Tiamat stores in totalCapacity. Tiamat derives totalCapacity from the
      // sum of every space entry, and it ignores the totalCapacity the client
      // sends. So give allUsers the capacity that is left after the entries
      // this editor does not show. Without this subtraction each save adds
      // those entries to the total a second time.
      parking.parkingProperties = helpers.withoutEmptySpaceGroups(
        helpers.mergeParkingSpaces(source.parkingProperties, [
          {
            parkingUserType: PARKING_USER_TYPE.ALL_USERS,
            numberOfSpaces: helpers.capacityForAllUsers(
              source.totalCapacity,
              source.parkingProperties,
            ),
          },
        ]),
      );
    }

    parking.name = {
      value: source.name,
      lang: window.config.defaultLanguageCode,
    };

    if (source.location) {
      let coordinates = source.location
        .map((c) => {
          if (!isFloat(c)) {
            return parseFloat(c + ".0000001");
          }
          return c;
        })
        .reverse();

      parking.geometry = {
        type: "Point",
        coordinates: coordinates,
      };
    } else {
      parking.geometry = null;
    }

    parking.accessibilityAssessment = source.accessibilityAssessment
      ? formatAccessibilityAssessments(
          JSON.parse(JSON.stringify(source.accessibilityAssessment)),
        )
      : source.accessibilityAssessment;

    // Tiamat replaces the whole set of equipment when the input carries one,
    // and keeps the stored set when the input omits it. Send the set only
    // after a cycle storage edit, so a save never rewrites equipment the
    // editor did not touch.
    if (source.placeEquipmentsChanged && source.placeEquipments) {
      parking.placeEquipments = helpers.placeEquipmentsToInput(
        source.placeEquipments,
      );
    }

    // Tiamat replaces its whole list when the input carries one, and keeps the
    // stored list when the input omits it. Send the list only after an edit,
    // so a save never rewrites hours the editor did not touch.
    if (
      source.availabilityConditionsChanged &&
      Array.isArray(source.availabilityConditions)
    ) {
      parking.availabilityConditions = source.availabilityConditions.map(
        availabilityConditionToInput,
      );
    }

    const variables = JSON.parse(JSON.stringify(parking));
    helpers.removeTypeNameRecursively(variables);

    return variables;
  });
};

const stripRedundantFields = (pathLink) => {
  delete pathLink.estimate;
  delete pathLink.duration;
  delete pathLink.inBetween;

  if (pathLink.to && pathLink.to.addressablePlace) {
    delete pathLink.to.addressablePlace.geometry;
  }

  if (pathLink.from && pathLink.from.addressablePlace) {
    delete pathLink.from.addressablePlace.geometry;
  }

  return pathLink;
};

const formatAccessibilityAssessments = (assessments) => {
  if (assessments && assessments.limitations) {
    Object.keys(defaultLimitations).forEach((key) => {
      if (!assessments.limitations[key]) {
        assessments.limitations[key] = AccessibilityLimitationType.UNKNOWN;
      }
    });
  }
  return assessments;
};

const isFloat = (n) => Number(n) === n && n % 1 !== 0;

export default helpers;
