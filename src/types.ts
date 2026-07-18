/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ActivityCategory = 'food' | 'sightseeing' | 'transport' | 'lodging' | 'activity';

export interface ItineraryItem {
  id: string;
  tripId: string;
  dayNumber: number; // 1-indexed
  title: string;
  category: ActivityCategory;
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  location: string;
  notes?: string;
  costEstimate: number;
  actualCost?: number;
  links?: string[];
  travelTimeToNext?: string; // Estimated travel time (e.g. "15 mins drive")
  travelModeToNext?: 'walking' | 'driving' | 'transit';
}

export interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'owner' | 'editor' | 'viewer';
  status: 'online' | 'offline';
  cursorLocation?: string; // name of field they are editing
  activeTab?: string;
}

export interface Comment {
  id: string;
  itemId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
}

export interface Expense {
  id: string;
  tripId: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  paidById: string; // Collaborator ID
  splitWithIds: string[]; // Collaborator IDs
  shares?: Record<string, number>; // custom amounts or percentages
}

export interface PackingItem {
  id: string;
  tripId: string;
  category: string;
  name: string;
  isPacked: boolean;
  packedById?: string;
  isGroupGear: boolean;
}

export interface Flight {
  id: string;
  tripId: string;
  flightNumber: string;
  airline: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: string;
  arrivalTime: string;
  gate: string;
  status: 'on-time' | 'delayed' | 'cancelled';
}

export interface HotelBooking {
  id: string;
  tripId: string;
  hotelName: string;
  roomType: string;
  pricePerNight: number;
  nights: number;
  checkInDate: string;
  checkOutDate: string;
  status: 'booked' | 'pending' | 'cancelled';
  image?: string;
  rating?: number;
}

export interface ActivityLog {
  id: string;
  tripId: string;
  user: string;
  action: string;
  timestamp: string;
}

export interface UserPreferences {
  interests: string[]; // food, nature, nightlife, culture, adventure, shopping, relaxation
  budgetLevel: 'budget' | 'moderate' | 'luxury';
  pace: 'relaxed' | 'moderate' | 'fast';
  season?: string;
}

export interface Trip {
  id: string;
  name: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  budget: {
    total: number;
    categories: Record<string, number>; // lodging, food, activities, transport, misc
  };
  status: 'upcoming' | 'past' | 'draft';
  coverImage?: string;
  preferences?: UserPreferences;
  collaborators: Collaborator[];
  itinerary: ItineraryItem[];
  expenses: Expense[];
  packingList: PackingItem[];
  flights: Flight[];
  hotelBookings?: HotelBooking[];
  activityLog: ActivityLog[];
  comments: Comment[];
}
