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

import gql from "graphql-tag";

const Fragments = {};

Fragments.accessibilityAssessment = {
  verbose: gql`
    fragment AccessibilityAssessment on AccessibilityAssessment {
      limitations {
        wheelchairAccess
        stepFreeAccess
        escalatorFreeAccess
        liftFreeAccess
        audibleSignalsAvailable
        visualSignsAvailable
        tactileGuidanceAvailable
      }
    }
  `,
};

Fragments.entityPermissions = gql`
  fragment EntityPermissions on EntityPermissions {
    allowedStopPlaceTypes
    allowedSubmodes
    bannedStopPlaceTypes
    bannedSubmodes
    canDelete
    canEdit
  }
`;

Fragments.groupOfStopPlaces = {
  verbose: gql`
    fragment GroupOfStopPlaces on GroupOfStopPlaces {
      id
      members {
        __typename
        id
        version
        name {
          value
        }
        description {
          value
        }
        geometry {
          coordinates
          type
        }
        permissions {
          ...EntityPermissions
        }
        ... on StopPlace {
          stopPlaceType
          submode
          topographicPlace {
            name {
              value
            }
            parentTopographicPlace {
              name {
                value
              }
            }
          }
          adjacentSites {
            ref
          }
          quays {
            id
            privateCode {
              value
            }
            publicCode
            geometry {
              coordinates
              type
            }
          }
        }
        ... on ParentStopPlace {
          id
          version
          topographicPlace {
            name {
              value
            }
            parentTopographicPlace {
              name {
                value
              }
            }
          }
          children {
            id
            version
            stopPlaceType
            submode
            geometry {
              coordinates
              type
            }
            name {
              value
            }
            permissions {
              ...EntityPermissions
            }
          }
        }
      }
      name {
        value
      }
      description {
        value
      }
      purposeOfGrouping {
        id
        name {
          value
        }
      }
      permissions {
        ...EntityPermissions
      }
    }
    ${Fragments.entityPermissions}
  `,
};

Fragments.placeEquipments = {
  verbose: gql`
    fragment PlaceEquipments on PlaceEquipments {
      id
      generalSign {
        id
        signContentType
        privateCode {
          value
        }
      }
      waitingRoomEquipment {
        seats
        heated
        stepFree
      }
      sanitaryEquipment {
        numberOfToilets
        gender
        sanitaryFacilityList
      }
      ticketingEquipment {
        ticketOffice
        ticketMachines
        ticketCounter
        numberOfMachines
        audioInterfaceAvailable
        tactileInterfaceAvailable
        inductionLoops
        lowCounterAccess
        wheelchairSuitable
      }
      cycleStorageEquipment {
        numberOfSpaces
        cycleStorageType
      }
      shelterEquipment {
        seats
        stepFree
        enclosed
      }
    }
  `,
};

Fragments.localServices = {
  verbose: gql`
    fragment LocalServices on LocalServices {
      assistanceService {
        assistanceFacilityList
        assistanceAvailability
      }
    }
  `,
};

Fragments.facilities = {
  verbose: gql`
    fragment SiteFacilitySet on SiteFacilitySet {
      mobilityFacilityList
      passengerInformationFacilityList
      passengerInformationEquipmentList
    }
  `,
};

Fragments.boardingPosition = {
  verbose: gql`
    fragment VerboseBoardingPosition on BoardingPosition {
      id
      publicCode
      geometry {
        coordinates
      }
    }
  `,
};

Fragments.quay = {
  verbose: gql`
      fragment VerboseQuay on Quay {
          id
          geometry {
              coordinates
          }
          version
          compassBearing
          publicCode
          privateCode {
              value
          }
          description {
              value
          }
          keyValues {
              key
              values
          }
          accessibilityAssessment {
              ...AccessibilityAssessment
          }
          placeEquipments {
              ...PlaceEquipments
          }
          facilities {
            ...SiteFacilitySet
          }
          lighting
          covered
          platformHeight
          length
          width
          boardingPositions {
              ...VerboseBoardingPosition
          }
      },
      ${Fragments.placeEquipments.verbose},
      ${Fragments.accessibilityAssessment.verbose}
      ${Fragments.facilities.verbose}
      ${Fragments.boardingPosition.verbose}
  `,
};

Fragments.stopPlace = {
  verbose: gql`
    fragment VerboseStopPlace on StopPlace {
        __typename
        id
        name {
            value
        }
        alternativeNames {
            nameType
            name {
                value
                lang
            }
        }
        publicCode
        privateCode {
            value
        }
        description {
            value
        }
        geometry {
            coordinates
        }
        adjacentSites {
            ref
        }
        quays {
            ...VerboseQuay
        }
        groups {
            id
            name {
                value
            }
        }
        tags {
            name
            comment
            created
            createdBy
            idReference
        }
        weighting
        stopPlaceType
        submode
        transportMode
        version
        keyValues {
            key
            values
        }
        tariffZones {
            name {
                value
            }
            id
        }
        fareZones {
          name {
            value
          }
          privateCode {
            value
          }
          id
        }
        topographicPlace {
            name {
                value
            }
            parentTopographicPlace {
                name {
                    value
                }
            }
            topographicPlaceType
        }
        accessibilityAssessment {
            ...AccessibilityAssessment
        }
        placeEquipments {
            ...PlaceEquipments
        }
        localServices {
            ...LocalServices
        }
        facilities {
            ...SiteFacilitySet
        }
        validBetween {
            fromDate
            toDate
        }
        modificationEnumeration
        permissions {
            ...EntityPermissions
        }
        url
        postalAddress {
            addressLine1 {
                value
            }
            town {
                value
            }
            postCode
        }
    }
    ${Fragments.quay.verbose},
    ${Fragments.placeEquipments.verbose},
    ${Fragments.localServices.verbose},
    ${Fragments.facilities.verbose},
    ${Fragments.accessibilityAssessment.verbose}
    ${Fragments.entityPermissions}
  `,
  reportView: gql`
      fragment ReportStopPlace on StopPlace {
          __typename
          id
          name {
              value
          }
          alternativeNames {
              nameType
              name {
                  value
                  lang
              }
          }
          geometry {
              coordinates
          }
          quays {
              ...VerboseQuay
          }
          tags {
              name
              comment
              created
              createdBy
              idReference
          }
          stopPlaceType
          submode
          transportMode
          version
          changedBy
          versionComment
          keyValues {
              key
              values
          }
          topographicPlace {
              name {
                  value
              }
              parentTopographicPlace {
                  name {
                      value
                  }
              }
              topographicPlaceType
          }
          accessibilityAssessment {
              ...AccessibilityAssessment
          }
          placeEquipments {
              ...PlaceEquipments
          }
          localServices {
            ...LocalServices
          }
          facilities {
            ...SiteFacilitySet
          }
          validBetween {
              fromDate
              toDate
          }
          modificationEnumeration
      }
      ${Fragments.quay.verbose},
      ${Fragments.placeEquipments.verbose},
      ${Fragments.accessibilityAssessment.verbose}
      ${Fragments.localServices.verbose}
      ${Fragments.facilities.verbose},
  `,
};

Fragments.parentStopPlace = {
  verbose: gql`
      fragment VerboseParentStopPlace on ParentStopPlace {
          __typename
          id
          name {
              value
          }
          alternativeNames {
            nameType
            name {
              value
              lang
              __typename
            }
            __typename
          }
          description {
              value
          }
          geometry {
              coordinates
          }
          tags {
              name
              comment
              created
              createdBy
              idReference
          }
          description {
              value
          }
          groups {
              id
              name {
                  value
              }
          }
          children {
              ...VerboseStopPlace
          }
          version
          validBetween {
              fromDate
              toDate
          }
          topographicPlace {
              name {
                  value
              }
              parentTopographicPlace {
                  name {
                      value
                  }
              }
              topographicPlaceType
          }
          permissions {
              ...EntityPermissions
          }
          url
          postalAddress {
            addressLine1 {
                value
            }
            town {
                value
            }
            postCode
        }
      },
      ${Fragments.stopPlace.verbose},
      ${Fragments.entityPermissions},
  `,
  reportView: gql`
    fragment ReportParentStopPlace on ParentStopPlace {
      __typename
      id
      name {
        value
      }
      version
      changedBy
      versionComment
      tags {
        name
        comment
        created
        createdBy
        idReference
      }
      topographicPlace {
        name {
          value
        }
        parentTopographicPlace {
          name {
            value
          }
        }
        topographicPlaceType
      }
      keyValues {
        values
        key
      }
      geometry {
        coordinates
      }
      validBetween {
        fromDate
        toDate
      }
      children {
        ...ReportStopPlace
      }
      modificationEnumeration
    }
    ${Fragments.stopPlace.reportView}
  `,
};

Fragments.pathLink = {
  verbose: gql`
    fragment VerbosePathLink on PathLink {
      id
      transferDuration {
        defaultDuration
      }
      geometry {
        type
        coordinates
      }
      from {
        placeRef {
          version
          ref
          addressablePlace {
            id
            geometry {
              coordinates
              type
            }
          }
        }
      }
      to {
        placeRef {
          version
          ref
          addressablePlace {
            id
            geometry {
              coordinates
              type
            }
          }
        }
      }
    }
  `,
};

Fragments.parking = {
  verbose: gql`
    fragment VerboseParking on Parking {
      id
      totalCapacity
      name {
        value
      }
      geometry {
        coordinates
      }
      parkingVehicleTypes
      validBetween {
        fromDate
        toDate
      }
      parkingLayout
      parkingType
      parkingPaymentProcess
      paymentMethods
      rechargingAvailable
      secure
      lighting
      covered
      organisationRef
      parkingProperties {
        id
        spaces {
          id
          parkingUserType
          parkingVehicleType
          parkingStayType
          numberOfSpaces
          numberOfSpacesWithRechargePoint
        }
      }
      accessibilityAssessment {
        ...AccessibilityAssessment
      }
      availabilityConditions {
        dayTypeRef
        isAvailable
        startTime
        endTime
        dayOffset
      }
      placeEquipments {
        id
        generalSign {
          id
          signContentType
          privateCode {
            type
            value
          }
          content {
            value
            lang
          }
        }
        waitingRoomEquipment {
          id
          seats
          heated
          stepFree
        }
        sanitaryEquipment {
          id
          numberOfToilets
          gender
          sanitaryFacilityList
        }
        ticketingEquipment {
          id
          ticketOffice
          ticketMachines
          ticketCounter
          numberOfMachines
          audioInterfaceAvailable
          tactileInterfaceAvailable
          inductionLoops
          lowCounterAccess
          wheelchairSuitable
        }
        cycleStorageEquipment {
          id
          numberOfSpaces
          cycleStorageType
        }
        shelterEquipment {
          id
          seats
          stepFree
          enclosed
        }
      }
    }
    ${Fragments.accessibilityAssessment.verbose}
  `,
};

export default Fragments;
