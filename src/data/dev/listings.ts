import type { Listing } from '../../domain/listing';

/**
 * DEVELOPMENT DATA. Every listing, seller and check result here is invented.
 * None of it comes from NMRC, a registry or a government body. See docs/DATA.md.
 * Pictures are illustrations drawn by scripts/make-illustrations.mjs.
 */
export const devListings: (Omit<Listing, 'sellerCheck'> & { awaitingReview?: boolean })[] = [
  {
    "id": "hm-101",
    "reference": "HMIP-000101",
    "title": "2-bedroom flat",
    "transaction": "For sale",
    "type": "Apartment",
    "state": "FCT (Abuja)",
    "city": "Abuja",
    "lga": "Abuja Municipal",
    "neighbourhood": "Lugbe",
    "price": 24000000,
    "bedrooms": 2,
    "bathrooms": 2,
    "toilets": 2,
    "sizeSqm": 85,
    "amenities": [
      "Parking",
      "Security",
      "Borehole water"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-12-04",
    "updatedOn": "2026-12-04",
    "description": "Second-floor flat in a gated block with a fitted kitchen and one parking space. The block has a shared borehole and a gatehouse. Shops and a bus stop are within a short walk.",
    "photos": [
      {
        "src": "/images/dev/hm-101-1.svg",
        "alt": "Illustration of the outside of a 2-bedroom flat"
      },
      {
        "src": "/images/dev/hm-101-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Northgate Homes",
    "sellerCategory": "Property developer",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-102",
    "reference": "HMIP-000102",
    "title": "3-bedroom terraced house",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Terraced",
    "state": "FCT (Abuja)",
    "city": "Abuja",
    "lga": "Abuja Municipal",
    "neighbourhood": "Gwarinpa",
    "price": 68000000,
    "bedrooms": 3,
    "bathrooms": 4,
    "toilets": 4,
    "sizeSqm": 170,
    "amenities": [
      "Parking",
      "Security",
      "Prepaid meter"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-11-28",
    "updatedOn": "2026-11-28",
    "description": "Three-bedroom terrace with a guest toilet, small rear yard and parking for two cars. The living room opens to the yard, and all bedrooms have fitted wardrobes. Electricity is on a prepaid meter.",
    "photos": [
      {
        "src": "/images/dev/hm-102-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom terraced house"
      },
      {
        "src": "/images/dev/hm-102-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Amina Bello",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-103",
    "reference": "HMIP-000103",
    "title": "5-bedroom detached house",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Detached",
    "state": "FCT (Abuja)",
    "city": "Abuja",
    "lga": "Abuja Municipal",
    "neighbourhood": "Katampe",
    "price": 185000000,
    "bedrooms": 5,
    "bathrooms": 6,
    "toilets": 6,
    "sizeSqm": 420,
    "amenities": [
      "Parking",
      "Security",
      "Staff quarters",
      "Borehole water"
    ],
    "availability": "Under offer",
    "completion": "Completed",
    "listedOn": "2026-11-12",
    "updatedOn": "2026-11-12",
    "description": "Five-bedroom house with staff quarters on a walled plot. There are two living rooms, a study and a two-room staff quarters, with a borehole and parking for four cars.",
    "photos": [
      {
        "src": "/images/dev/hm-103-1.svg",
        "alt": "Illustration of the outside of a 5-bedroom detached house"
      },
      {
        "src": "/images/dev/hm-103-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Crestfield Properties",
    "sellerCategory": "Estate agent",
    "propertyCheck": "under-review"
  },
  {
    "id": "hm-104",
    "reference": "HMIP-000104",
    "title": "2-bedroom flat",
    "transaction": "For sale",
    "type": "Apartment",
    "state": "Lagos",
    "city": "Lagos",
    "lga": "Lagos Mainland",
    "neighbourhood": "Yaba",
    "price": 42000000,
    "bedrooms": 2,
    "bathrooms": 2,
    "toilets": 3,
    "sizeSqm": 90,
    "amenities": [
      "Prepaid meter",
      "Borehole water"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-12-01",
    "updatedOn": "2026-12-01",
    "description": "First-floor flat close to the rail station. The flat has a living and dining area, a fitted kitchen and a guest toilet. Water comes from a borehole.",
    "photos": [
      {
        "src": "/images/dev/hm-104-1.svg",
        "alt": "Illustration of the outside of a 2-bedroom flat"
      },
      {
        "src": "/images/dev/hm-104-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Tunde Adeyemi",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-105",
    "reference": "HMIP-000105",
    "title": "4-bedroom semi-detached house",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Semi-detached",
    "state": "Lagos",
    "city": "Lagos",
    "lga": "Eti-Osa",
    "neighbourhood": "Ajah",
    "price": 75000000,
    "bedrooms": 4,
    "bathrooms": 4,
    "toilets": 5,
    "sizeSqm": 210,
    "amenities": [
      "Parking",
      "Security"
    ],
    "availability": "Available",
    "completion": "Under construction",
    "listedOn": "2026-11-20",
    "updatedOn": "2026-11-20",
    "description": "Four-bedroom semi-detached house due for handover in mid 2027. Buyers can choose internal finishes before handover. The close has one controlled entrance.",
    "photos": [
      {
        "src": "/images/dev/hm-105-1.svg",
        "alt": "Illustration of the outside of a 4-bedroom semi-detached house"
      },
      {
        "src": "/images/dev/hm-105-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Lagoonside Developments",
    "sellerCategory": "Property developer",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-106",
    "reference": "HMIP-000106",
    "title": "2-bedroom bungalow",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Bungalow",
    "state": "Ogun",
    "city": "Mowe",
    "lga": "Obafemi Owode",
    "neighbourhood": "Mowe",
    "price": 18500000,
    "bedrooms": 2,
    "bathrooms": 2,
    "toilets": 2,
    "sizeSqm": 95,
    "amenities": [
      "Parking",
      "Borehole water"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-11-30",
    "updatedOn": "2026-11-30",
    "description": "Two-bedroom bungalow on a 300 square metre plot, a short drive from the expressway. It has a living room, kitchen and store. The compound is walled and takes two cars.",
    "photos": [
      {
        "src": "/images/dev/hm-106-1.svg",
        "alt": "Illustration of the outside of a 2-bedroom bungalow"
      },
      {
        "src": "/images/dev/hm-106-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Ogunleye Estates",
    "sellerCategory": "Estate agent",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-107",
    "reference": "HMIP-000107",
    "title": "2-bedroom bungalow",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Bungalow",
    "state": "Ogun",
    "city": "Sagamu",
    "lga": "Sagamu",
    "neighbourhood": "Sagamu GRA",
    "price": 14000000,
    "bedrooms": 2,
    "bathrooms": 1,
    "toilets": 2,
    "sizeSqm": 78,
    "amenities": [
      "Parking"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-10-27",
    "updatedOn": "2026-10-27",
    "description": "Compact two-bedroom bungalow with room to extend. The plot leaves space at the back for another bedroom, subject to planning approval.",
    "photos": [
      {
        "src": "/images/dev/hm-107-1.svg",
        "alt": "Illustration of the outside of a 2-bedroom bungalow"
      },
      {
        "src": "/images/dev/hm-107-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Ifeoma Nwosu",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "documents-submitted"
  },
  {
    "id": "hm-108",
    "reference": "HMIP-000108",
    "title": "4-bedroom detached house",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Detached",
    "state": "Enugu",
    "city": "Enugu",
    "lga": "Enugu North",
    "neighbourhood": "Independence Layout",
    "price": 92000000,
    "bedrooms": 4,
    "bathrooms": 5,
    "toilets": 5,
    "sizeSqm": 280,
    "amenities": [
      "Parking",
      "Security",
      "Borehole water"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-11-06",
    "updatedOn": "2026-11-06",
    "description": "Four-bedroom detached house with a front garden and covered parking. There is a family lounge upstairs, a fitted kitchen with a store and a borehole in the compound.",
    "photos": [
      {
        "src": "/images/dev/hm-108-1.svg",
        "alt": "Illustration of the outside of a 4-bedroom detached house"
      },
      {
        "src": "/images/dev/hm-108-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Hillcrest Realty",
    "sellerCategory": "Estate agent",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-109",
    "reference": "HMIP-000109",
    "title": "3-bedroom flat",
    "transaction": "For sale",
    "type": "Apartment",
    "state": "Rivers",
    "city": "Port Harcourt",
    "lga": "Obio/Akpor",
    "neighbourhood": "Rumuokwuta",
    "price": 31000000,
    "bedrooms": 3,
    "bathrooms": 3,
    "toilets": 4,
    "sizeSqm": 120,
    "amenities": [
      "Parking",
      "Generator space"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-11-17",
    "updatedOn": "2026-11-17",
    "description": "Ground-floor flat in a block of four. The flat has a front veranda, a fitted kitchen and shared compound parking with space for a generator.",
    "photos": [
      {
        "src": "/images/dev/hm-109-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom flat"
      },
      {
        "src": "/images/dev/hm-109-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Boma George",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "under-review"
  },
  {
    "id": "hm-110",
    "reference": "HMIP-000110",
    "title": "3-bedroom bungalow",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Bungalow",
    "state": "Kano",
    "city": "Kano",
    "lga": "Kumbotso",
    "neighbourhood": "Kumbotso",
    "price": 22000000,
    "bedrooms": 3,
    "bathrooms": 2,
    "toilets": 3,
    "sizeSqm": 130,
    "amenities": [
      "Parking",
      "Borehole water"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-11-02",
    "updatedOn": "2026-11-02",
    "description": "Three-bedroom bungalow with an enclosed courtyard. Rooms open on to the courtyard. The house is on a graded road with a borehole in the compound.",
    "photos": [
      {
        "src": "/images/dev/hm-110-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom bungalow"
      },
      {
        "src": "/images/dev/hm-110-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Dala Housing Cooperative",
    "sellerCategory": "Property developer",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-111",
    "reference": "HMIP-000111",
    "title": "3-bedroom terraced house",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Terraced",
    "state": "Oyo",
    "city": "Ibadan",
    "lga": "Lagelu",
    "neighbourhood": "Akobo",
    "price": 38000000,
    "bedrooms": 3,
    "bathrooms": 3,
    "toilets": 4,
    "sizeSqm": 150,
    "amenities": [
      "Parking",
      "Security"
    ],
    "availability": "Available",
    "completion": "Under construction",
    "listedOn": "2026-12-06",
    "updatedOn": "2026-12-06",
    "description": "Terrace in a new close of eight houses, due for handover in early 2027. Each house has its own parking bay and a small back yard. The close has a gatehouse.",
    "photos": [
      {
        "src": "/images/dev/hm-111-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom terraced house"
      },
      {
        "src": "/images/dev/hm-111-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Ibadan Crest Homes",
    "sellerCategory": "Property developer",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-112",
    "reference": "HMIP-000112",
    "title": "3-bedroom semi-detached house",
    "transaction": "For sale",
    "type": "House",
    "buildingType": "Semi-detached",
    "state": "Kaduna",
    "city": "Kaduna",
    "lga": "Kaduna South",
    "neighbourhood": "Barnawa",
    "price": 46000000,
    "bedrooms": 3,
    "bathrooms": 4,
    "toilets": 4,
    "sizeSqm": 180,
    "amenities": [
      "Parking",
      "Prepaid meter"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-10-19",
    "updatedOn": "2026-10-19",
    "description": "Three-bedroom semi-detached house on a tarred street. The living room is downstairs with a guest toilet, and the bedrooms are upstairs, all with bathrooms.",
    "photos": [
      {
        "src": "/images/dev/hm-112-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom semi-detached house"
      },
      {
        "src": "/images/dev/hm-112-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Musa Ibrahim",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-113",
    "reference": "HMIP-000113",
    "title": "3-bedroom flat",
    "transaction": "For sale",
    "type": "Apartment",
    "state": "Lagos",
    "city": "Lagos",
    "lga": "Ikeja",
    "neighbourhood": "Ikeja",
    "price": 55000000,
    "bedrooms": 3,
    "bathrooms": 3,
    "toilets": 4,
    "sizeSqm": 125,
    "amenities": [
      "Parking"
    ],
    "availability": "Available",
    "completion": "Completed",
    "listedOn": "2026-12-07",
    "updatedOn": "2026-12-07",
    "description": "Third-floor flat with three bedrooms, each with its own bathroom. The block has a gatehouse and shared parking.",
    "photos": [
      {
        "src": "/images/dev/hm-113-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom flat"
      },
      {
        "src": "/images/dev/hm-113-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Bayo Ojo",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "documents-submitted",
    "awaitingReview": true
  },
  {
    "id": "hm-114",
    "reference": "HMIP-000114",
    "title": "2-bedroom flat",
    "transaction": "For rent",
    "type": "Apartment",
    "state": "Lagos",
    "city": "Lagos",
    "lga": "Lagos Mainland",
    "neighbourhood": "Yaba",
    "price": 2400000,
    "bedrooms": 2,
    "bathrooms": 2,
    "toilets": 3,
    "sizeSqm": 88,
    "amenities": [
      "Prepaid meter",
      "Security"
    ],
    "availability": "Available",
    "listedOn": "2026-12-05",
    "updatedOn": "2026-12-05",
    "description": "Two-bedroom flat let by the year. Rent is paid yearly. The flat has a fitted kitchen, a prepaid meter and a guard at the gate.",
    "photos": [
      {
        "src": "/images/dev/hm-114-1.svg",
        "alt": "Illustration of the outside of a 2-bedroom flat"
      },
      {
        "src": "/images/dev/hm-114-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Mainland Lettings",
    "sellerCategory": "Estate agent",
    "propertyCheck": "review-completed"
  },
  {
    "id": "hm-115",
    "reference": "HMIP-000115",
    "title": "3-bedroom terraced house",
    "transaction": "For rent",
    "type": "House",
    "buildingType": "Terraced",
    "state": "FCT (Abuja)",
    "city": "Abuja",
    "lga": "Abuja Municipal",
    "neighbourhood": "Gwarinpa",
    "price": 4500000,
    "bedrooms": 3,
    "bathrooms": 3,
    "toilets": 4,
    "sizeSqm": 160,
    "amenities": [
      "Parking",
      "Security",
      "Borehole water"
    ],
    "availability": "Available",
    "listedOn": "2026-11-25",
    "updatedOn": "2026-11-25",
    "description": "Three-bedroom terrace let by the year. Rent is paid yearly. The house has a fitted kitchen, a borehole and parking for two cars.",
    "photos": [
      {
        "src": "/images/dev/hm-115-1.svg",
        "alt": "Illustration of the outside of a 3-bedroom terraced house"
      },
      {
        "src": "/images/dev/hm-115-2.svg",
        "alt": "Illustration of a living room"
      }
    ],
    "sellerName": "Amina Bello",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "under-review"
  },
  {
    "id": "hm-116",
    "reference": "HMIP-000116",
    "title": "600 m² plot",
    "transaction": "For sale",
    "type": "Land",
    "state": "Ogun",
    "city": "Mowe",
    "lga": "Obafemi Owode",
    "neighbourhood": "Mowe",
    "price": 6500000,
    "sizeSqm": 600,
    "amenities": [],
    "availability": "Available",
    "listedOn": "2026-11-22",
    "updatedOn": "2026-11-22",
    "description": "Level 600 square metre plot on an untarred access road. The plot is a rectangle of about 20 by 30 metres, with houses already built on neighbouring plots.",
    "photos": [
      {
        "src": "/images/dev/hm-116-1.svg",
        "alt": "Illustration of an open plot marked by boundary beacons"
      }
    ],
    "sellerName": "Ogunleye Estates",
    "sellerCategory": "Estate agent",
    "propertyCheck": "documents-submitted"
  },
  {
    "id": "hm-117",
    "reference": "HMIP-000117",
    "title": "Shop and office space",
    "transaction": "For rent",
    "type": "Commercial property",
    "state": "Rivers",
    "city": "Port Harcourt",
    "lga": "Obio/Akpor",
    "neighbourhood": "Rumuokwuta",
    "price": 3800000,
    "toilets": 2,
    "sizeSqm": 110,
    "amenities": [
      "Parking",
      "Generator space"
    ],
    "availability": "Available",
    "listedOn": "2026-11-09",
    "updatedOn": "2026-11-09",
    "description": "Ground-floor shop and office space on a main road. The front opens to the road for customers, with an office, two toilets and space for a generator behind.",
    "photos": [
      {
        "src": "/images/dev/hm-117-1.svg",
        "alt": "Illustration of a two-storey commercial building with a glazed shopfront"
      },
      {
        "src": "/images/dev/hm-117-2.svg",
        "alt": "Illustration of an open commercial floor"
      }
    ],
    "sellerName": "Boma George",
    "sellerCategory": "Individual property owner",
    "propertyCheck": "review-completed"
  }
];
