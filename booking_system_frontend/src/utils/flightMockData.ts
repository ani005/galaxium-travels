import type { Flight } from '../types';

// ==================== Type Definitions ====================

export interface ShipDetails {
  name: string;
  model: string;
  manufacturer: string;
  capacity: number;
  yearBuilt: string;
  features: string[];
}

export interface ClassAmenities {
  economy: string[];
  business: string[];
  galaxium: string[];
}

export interface FlightPolicies {
  baggage: {
    carryOn: string;
    checked: string;
    excess: string;
  };
  cancellation: {
    policy: string;
    fee: string;
    refund: string;
  };
}

export interface MissionPhase {
  phase: string;
  time: string;
  description: string;
  icon: string;
}

export interface FlightDetails {
  ship: ShipDetails;
  amenities: ClassAmenities;
  policies: FlightPolicies;
  timeline: MissionPhase[];
}

// ==================== Ship Data ====================

const SHIP_NAMES = [
  { name: 'Starship Endeavour', model: 'Orion-Class Deep Space Cruiser', manufacturer: 'SpaceX Interplanetary' },
  { name: 'Cosmic Voyager', model: 'Artemis-Class Transport', manufacturer: 'Blue Origin Galactic' },
  { name: 'Nebula Explorer', model: 'Apollo-Class Liner', manufacturer: 'Virgin Galactic Systems' },
  { name: 'Stellar Pathfinder', model: 'Mercury-Class Shuttle', manufacturer: 'Boeing Space Division' },
  { name: 'Galactic Pioneer', model: 'Titan-Class Heavy Cruiser', manufacturer: 'Lockheed Martin Space' },
];

// ==================== Helper Functions ====================

const calculateDurationInDays = (departureTime: string, arrivalTime: string): number => {
  const departure = new Date(departureTime);
  const arrival = new Date(arrivalTime);
  const durationMs = arrival.getTime() - departure.getTime();
  return durationMs / (1000 * 60 * 60 * 24);
};

const formatTimeOffset = (hours: number): string => {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `T+${h}:${m.toString().padStart(2, '0')}`;
};

// ==================== Ship Details Generator ====================

export const generateShipDetails = (flight: Flight): ShipDetails => {
  const shipIndex = flight.flight_id % SHIP_NAMES.length;
  const shipData = SHIP_NAMES[shipIndex];
  
  const durationDays = calculateDurationInDays(flight.departure_time, flight.arrival_time);
  
  // Determine capacity based on route duration
  let capacity: number;
  if (durationDays < 5) {
    capacity = 100 + (flight.flight_id % 50);
  } else if (durationDays < 10) {
    capacity = 150 + (flight.flight_id % 100);
  } else {
    capacity = 250 + (flight.flight_id % 150);
  }
  
  // Base features for all ships
  const features = [
    'Artificial Gravity',
    'Radiation Shielding',
    'Advanced Life Support',
  ];
  
  // Add features based on route duration
  if (durationDays > 7) {
    features.push('Hydroponics Bay', 'Medical Facility');
  }
  
  // Add features based on capacity
  if (capacity > 200) {
    features.push('Recreation Deck', 'Observation Lounge');
  }
  
  const yearBuilt = (2024 + (flight.flight_id % 3)).toString();
  
  return {
    ...shipData,
    capacity,
    yearBuilt,
    features,
  };
};

// ==================== Amenities Generator ====================

export const generateAmenities = (flight: Flight): ClassAmenities => {
  const durationDays = calculateDurationInDays(flight.departure_time, flight.arrival_time);
  const isLongRoute = durationDays > 7;
  
  const economy = [
    'Standard reclining seat',
    'Complimentary meal service',
    'In-flight entertainment system',
    'Personal storage locker',
    'Standard baggage allowance',
  ];
  
  if (isLongRoute) {
    economy.push('Extended comfort padding');
  }
  
  const business = [
    'Lie-flat seat with privacy divider',
    'Premium meal selection',
    'Priority boarding and deplaning',
    'Enhanced entertainment system',
    'Increased baggage allowance',
    'Access to departure lounge',
  ];
  
  if (isLongRoute) {
    business.push('Sleep kit and amenities');
  }
  
  const galaxium = [
    'Private suite with bed',
    'Gourmet dining with chef',
    'Personal concierge service',
    'Spa and wellness facilities',
    'Premium baggage service',
    'VIP lounge access',
    'Zero-gravity experience chamber',
  ];
  
  if (isLongRoute) {
    galaxium.push('Private shower facilities');
  }
  
  return { economy, business, galaxium };
};

// ==================== Policies Generator ====================

export const generatePolicies = (): FlightPolicies => {
  return {
    baggage: {
      carryOn: '1 bag, 10kg maximum',
      checked: '2 bags, 50kg total',
      excess: '$150 per additional bag',
    },
    cancellation: {
      policy: 'Free cancellation up to 48 hours before departure',
      fee: '50% refund if cancelled 24-48 hours before departure',
      refund: 'No refund if cancelled less than 24 hours before departure',
    },
  };
};

// ==================== Mission Timeline Generator ====================

export const generateMissionTimeline = (flight: Flight): MissionPhase[] => {
  const departure = new Date(flight.departure_time);
  const arrival = new Date(flight.arrival_time);
  const durationMs = arrival.getTime() - departure.getTime();
  const durationHours = durationMs / (1000 * 60 * 60);
  
  const phases: MissionPhase[] = [
    {
      phase: 'Launch',
      time: 'T+0:00',
      description: `Departure from ${flight.origin} spaceport with main engine ignition`,
      icon: 'Rocket',
    },
    {
      phase: 'Transfer Burn',
      time: formatTimeOffset(durationHours * 0.05),
      description: `Main engine burn to establish trajectory toward ${flight.destination}`,
      icon: 'Zap',
    },
    {
      phase: 'Coast Phase',
      time: formatTimeOffset(durationHours * 0.15),
      description: 'Unpowered flight through space, passengers may move about cabin',
      icon: 'Navigation',
    },
    {
      phase: 'Orbital Insertion',
      time: formatTimeOffset(durationHours * 0.90),
      description: `Approach and orbital capture around ${flight.destination}`,
      icon: 'Orbit',
    },
    {
      phase: 'Landing',
      time: formatTimeOffset(durationHours),
      description: `Final descent and touchdown at ${flight.destination} spaceport`,
      icon: 'MapPin',
    },
  ];
  
  return phases;
};

// ==================== Main Generator Function ====================

export const generateFlightDetails = (flight: Flight): FlightDetails => {
  return {
    ship: generateShipDetails(flight),
    amenities: generateAmenities(flight),
    policies: generatePolicies(),
    timeline: generateMissionTimeline(flight),
  };
};

// Made with Bob
