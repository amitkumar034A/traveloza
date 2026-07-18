/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini client successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize Gemini client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY provided. Using rich template fallback for AI features.");
}

const TRIPS_FILE = path.join(process.cwd(), "trips.json");

// Define Mock Pre-seeded Data for outstanding first experience
const initialCollaborators = [
  { id: "collab-1", name: "Amit (You)", email: "amit@wherenext.com", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100", role: "owner", status: "online" },
  { id: "collab-2", name: "Chloe", email: "chloe@wherenext.com", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", role: "editor", status: "online" },
  { id: "collab-3", name: "Sam", email: "sam@wherenext.com", avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100", role: "editor", status: "online" },
  { id: "collab-4", name: "Dave", email: "dave@wherenext.com", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", role: "viewer", status: "offline" }
];

const initialTrips = [
  {
    id: "trip-iceland",
    name: "Epic Iceland Road Trip",
    destination: "Reykjavík & South Coast, Iceland",
    startDate: "2026-10-12",
    endDate: "2026-10-18",
    budget: {
      total: 6500,
      categories: { lodging: 2200, food: 1300, activities: 1800, transport: 1000, misc: 200 }
    },
    status: "upcoming",
    coverImage: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200",
    preferences: {
      interests: ["nature", "adventure", "food"],
      budgetLevel: "moderate",
      pace: "moderate"
    },
    collaborators: initialCollaborators,
    itinerary: [
      {
        id: "item-ice-1",
        tripId: "trip-iceland",
        dayNumber: 1,
        title: "Arrive at KEF & Blue Lagoon Geothermal Spa",
        category: "lodging",
        startTime: "09:00",
        endTime: "13:00",
        location: "Keflavík International Airport & Grindavik",
        notes: "Pick up the 4WD rental SUV first. Soak in the silica-rich waters to cure jet lag! Ticket confirmation: #BLUE-9981.",
        costEstimate: 120,
        actualCost: 125,
        links: ["https://www.bluelagoon.com"],
        travelTimeToNext: "45 mins drive",
        travelModeToNext: "driving"
      },
      {
        id: "item-ice-2",
        tripId: "trip-iceland",
        dayNumber: 1,
        title: "Check-in at Reykjavík Boutique Hotel",
        category: "lodging",
        startTime: "14:30",
        endTime: "15:30",
        location: "Laugavegur, 101 Reykjavík",
        notes: "Charming hotel in the city center. Free coffee and nice Scandi design.",
        costEstimate: 200,
        actualCost: 200,
        travelTimeToNext: "10 mins walking",
        travelModeToNext: "walking"
      },
      {
        id: "item-ice-3",
        tripId: "trip-iceland",
        dayNumber: 1,
        title: "Dinner at Bæjarins Beztu Pylsur & Explore Downtown",
        category: "food",
        startTime: "18:00",
        endTime: "21:00",
        location: "Tryggvagata 1, Reykjavík",
        notes: "Legendary hot dog stand! Try 'eina með öllu' (one with everything). Walk up to Hallgrímskirkja church.",
        costEstimate: 15,
        actualCost: 12,
        links: ["https://www.bbp.is"],
        travelTimeToNext: "1 hour drive",
        travelModeToNext: "driving"
      },
      {
        id: "item-ice-4",
        tripId: "trip-iceland",
        dayNumber: 2,
        title: "Thingvellir National Park Hike",
        category: "sightseeing",
        startTime: "09:00",
        endTime: "12:00",
        location: "Thingvellir, Golden Circle",
        notes: "Walk between the North American and Eurasian tectonic plates. Silfra fissure view.",
        costEstimate: 10,
        actualCost: 8,
        travelTimeToNext: "50 mins drive",
        travelModeToNext: "driving"
      },
      {
        id: "item-ice-5",
        tripId: "trip-iceland",
        dayNumber: 2,
        title: "Geysir Geothermal Area & Gullfoss Waterfall",
        category: "sightseeing",
        startTime: "13:00",
        endTime: "16:30",
        location: "Haukadalur Valley, Golden Circle",
        notes: "Watch Strokkur erupt every 8-10 minutes! Have traditional meat soup at Geysir Center.",
        costEstimate: 30,
        actualCost: 35,
        travelTimeToNext: "1 hour 15 mins drive",
        travelModeToNext: "driving"
      },
      {
        id: "item-ice-6",
        tripId: "trip-iceland",
        dayNumber: 3,
        title: "Seljalandsfoss & Skógafoss Waterfalls",
        category: "sightseeing",
        startTime: "09:30",
        endTime: "13:00",
        location: "South Coast Route 1",
        notes: "Walk behind Seljalandsfoss (bring rain jackets!) and climb the steps of Skógafoss.",
        costEstimate: 5,
        actualCost: 5,
        travelTimeToNext: "30 mins drive",
        travelModeToNext: "driving"
      },
      {
        id: "item-ice-7",
        tripId: "trip-iceland",
        dayNumber: 3,
        title: "Black Sand Beach (Reynisfjara) Sunset",
        category: "sightseeing",
        startTime: "15:00",
        endTime: "17:30",
        location: "Vík í Mýrdal",
        notes: "BEWARE of dangerous sneaker waves. Majestic basalt columns. Take stunning photos.",
        costEstimate: 0,
        actualCost: 0,
        travelTimeToNext: "5 mins drive",
        travelModeToNext: "driving"
      }
    ],
    expenses: [
      { id: "exp-ice-1", tripId: "trip-iceland", title: "4WD Rental SUV Package", amount: 950, category: "transport", date: "2026-10-12", paidById: "collab-1", splitWithIds: ["collab-1", "collab-2", "collab-3"] },
      { id: "exp-ice-2", tripId: "trip-iceland", title: "Blue Lagoon Standard Tickets", amount: 375, category: "activities", date: "2026-10-12", paidById: "collab-2", splitWithIds: ["collab-1", "collab-2", "collab-3"] },
      { id: "exp-ice-3", tripId: "trip-iceland", title: "Cozy Reykjavík AirBnb deposit", amount: 1200, category: "lodging", date: "2026-10-11", paidById: "collab-3", splitWithIds: ["collab-1", "collab-2", "collab-3"] },
      { id: "exp-ice-4", tripId: "trip-iceland", title: "Group Dinner & Craft Beers", amount: 240, category: "food", date: "2026-10-12", paidById: "collab-1", splitWithIds: ["collab-1", "collab-2", "collab-3"] }
    ],
    packingList: [
      { id: "pack-ice-1", tripId: "trip-iceland", category: "Clothing", name: "Heavy Windproof Parka / Rain Jacket", isPacked: true, packedById: "collab-1", isGroupGear: false },
      { id: "pack-ice-2", tripId: "trip-iceland", category: "Clothing", name: "Thermal base layers (wool recommended)", isPacked: true, packedById: "collab-2", isGroupGear: false },
      { id: "pack-ice-3", tripId: "trip-iceland", category: "Gear", name: "DSLR Camera & Tripod for Northern Lights", isPacked: false, isGroupGear: true },
      { id: "pack-ice-4", tripId: "trip-iceland", category: "Essentials", name: "Iceland Plug Adapters (Type C/F)", isPacked: true, packedById: "collab-3", isGroupGear: true },
      { id: "pack-ice-5", tripId: "trip-iceland", category: "Essentials", name: "Swimwear for hot springs", isPacked: false, isGroupGear: false }
    ],
    flights: [
      { id: "fl-ice-1", tripId: "trip-iceland", flightNumber: "FI612", airline: "Icelandair", departureCity: "JFK", arrivalCity: "KEF", departureTime: "14:00", arrivalTime: "23:45", gate: "B28", status: "on-time" },
      { id: "fl-ice-2", tripId: "trip-iceland", flightNumber: "FI615", airline: "Icelandair", departureCity: "KEF", arrivalCity: "JFK", departureTime: "17:10", arrivalTime: "19:30", gate: "A4", status: "on-time" }
    ],
    activityLog: [
      { id: "log-ice-1", tripId: "trip-iceland", user: "Amit", action: "Created the Iceland itinerary and invited collaborators", timestamp: "2026-07-16T10:00:00.000Z" },
      { id: "log-ice-2", tripId: "trip-iceland", user: "Chloe", action: "Added 'Blue Lagoon' spa booking on Day 1", timestamp: "2026-07-16T11:15:00.000Z" },
      { id: "log-ice-3", tripId: "trip-iceland", user: "Sam", action: "Paid for airbnb deposit ($1200)", timestamp: "2026-07-16T12:45:00.000Z" }
    ],
    comments: [
      { id: "c-ice-1", itemId: "item-ice-1", authorId: "collab-2", authorName: "Chloe", authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", content: "I booked this for 11:00 AM! Let's get there directly from the car rental.", timestamp: "2026-07-16T11:16:00.000Z" },
      { id: "c-ice-2", itemId: "item-ice-1", authorId: "collab-1", authorName: "Amit", authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100", content: "Awesome work! That will be incredible right after the flight.", timestamp: "2026-07-16T11:20:00.000Z" }
    ]
  },
  {
    id: "trip-lisbon",
    name: "Lisbon Culture & Sunny Beaches",
    destination: "Lisbon, Sintra & Cascais, Portugal",
    startDate: "2026-08-05",
    endDate: "2026-08-10",
    budget: {
      total: 3400,
      categories: { lodging: 1200, food: 1000, activities: 700, transport: 400, misc: 100 }
    },
    status: "upcoming",
    coverImage: "https://images.unsplash.com/photo-1509840144524-a297052f015a?w=1200",
    preferences: {
      interests: ["food", "culture", "nightlife"],
      budgetLevel: "budget",
      pace: "relaxed"
    },
    collaborators: initialCollaborators,
    itinerary: [
      {
        id: "item-lis-1",
        tripId: "trip-lisbon",
        dayNumber: 1,
        title: "Arrive at LIS & Explore Alfama Old Town",
        category: "sightseeing",
        startTime: "12:00",
        endTime: "16:00",
        location: "Alfama Neighborhood, Lisbon",
        notes: "Get lost in the narrow winding streets. Listen to live Fado. Climb up to Castelo de S. Jorge.",
        costEstimate: 15,
        actualCost: 15,
        travelTimeToNext: "15 mins ride",
        travelModeToNext: "transit"
      },
      {
        id: "item-lis-2",
        tripId: "trip-lisbon",
        dayNumber: 1,
        title: "Dinner & Drinks in Bairro Alto",
        category: "food",
        startTime: "20:00",
        endTime: "23:59",
        location: "Rua do Diário de Notícias, Lisbon",
        notes: "Great atmosphere, cheap caipirinhas, amazing tapas. Let's try Tasca do Chico.",
        costEstimate: 35,
        actualCost: 30,
        travelTimeToNext: "25 mins driving",
        travelModeToNext: "driving"
      },
      {
        id: "item-lis-3",
        tripId: "trip-lisbon",
        dayNumber: 2,
        title: "Day Trip to Sintra Palaces (Pena Palace)",
        category: "sightseeing",
        startTime: "09:00",
        endTime: "16:00",
        location: "Sintra, Portugal",
        notes: "Take the train from Rossio Station. Pena Palace is gorgeous but crowded! Buy tickets in advance.",
        costEstimate: 25,
        actualCost: 25,
        links: ["https://www.parquesdesintra.pt"],
        travelTimeToNext: "30 mins drive",
        travelModeToNext: "driving"
      }
    ],
    expenses: [
      { id: "exp-lis-1", tripId: "trip-lisbon", title: "Lisbon City Center Loft", amount: 800, category: "lodging", date: "2026-08-04", paidById: "collab-2", splitWithIds: ["collab-1", "collab-2", "collab-3"] },
      { id: "exp-lis-2", tripId: "trip-lisbon", title: "Sintra Pena Palace Group Tickets", amount: 75, category: "activities", date: "2026-08-05", paidById: "collab-1", splitWithIds: ["collab-1", "collab-2", "collab-3"] }
    ],
    packingList: [
      { id: "pack-lis-1", tripId: "trip-lisbon", category: "Essentials", name: "Comfortable walking shoes (Lisbon is hilly with slippery stone tile pavement)", isPacked: true, packedById: "collab-1", isGroupGear: false },
      { id: "pack-lis-2", tripId: "trip-lisbon", category: "Clothing", name: "Sunglasses & Sunscreen (SPF 50)", isPacked: false, isGroupGear: false }
    ],
    flights: [
      { id: "fl-lis-1", tripId: "trip-lisbon", flightNumber: "TP208", airline: "TAP Air Portugal", departureCity: "EWR", arrivalCity: "LIS", departureTime: "18:00", arrivalTime: "06:15", gate: "C120", status: "on-time" }
    ],
    activityLog: [
      { id: "log-lis-1", tripId: "trip-lisbon", user: "Chloe", action: "Created the Lisbon itinerary draft", timestamp: "2026-07-15T09:30:00.000Z" }
    ],
    comments: []
  }
];

// Helper to read database
function readTrips(): any[] {
  try {
    if (!fs.existsSync(TRIPS_FILE)) {
      fs.writeFileSync(TRIPS_FILE, JSON.stringify(initialTrips, null, 2), "utf8");
      return initialTrips;
    }
    const data = fs.readFileSync(TRIPS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading trips file, using initial data:", err);
    return initialTrips;
  }
}

// Helper to write database
function writeTrips(trips: any[]) {
  try {
    fs.writeFileSync(TRIPS_FILE, JSON.stringify(trips, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing to trips file:", err);
  }
}

// API Routes

// Get all trips
app.get("/api/trips", (req, res) => {
  const trips = readTrips();
  res.json(trips);
});

// Create new trip
app.post("/api/trips", (req, res) => {
  const trips = readTrips();
  const newTrip = req.body;
  
  if (!newTrip.id) {
    newTrip.id = "trip-" + Date.now();
  }
  
  // Set defaults if empty
  newTrip.itinerary = newTrip.itinerary || [];
  newTrip.expenses = newTrip.expenses || [];
  newTrip.packingList = newTrip.packingList || [];
  newTrip.flights = newTrip.flights || [];
  newTrip.hotelBookings = newTrip.hotelBookings || [];
  newTrip.comments = newTrip.comments || [];
  newTrip.activityLog = newTrip.activityLog || [
    {
      id: "log-" + Date.now(),
      tripId: newTrip.id,
      user: "Amit",
      action: "Created the trip to " + newTrip.destination,
      timestamp: new Date().toISOString()
    }
  ];
  newTrip.collaborators = newTrip.collaborators || initialCollaborators;

  trips.push(newTrip);
  writeTrips(trips);
  res.status(201).json(newTrip);
});

// Update trip
app.put("/api/trips/:id", (req, res) => {
  const trips = readTrips();
  const tripId = req.params.id;
  const updatedTrip = req.body;
  
  const index = trips.findIndex(t => t.id === tripId);
  if (index === -1) {
    return res.status(404).json({ error: "Trip not found" });
  }

  // Ensure arrays are preserved
  updatedTrip.itinerary = updatedTrip.itinerary || [];
  updatedTrip.expenses = updatedTrip.expenses || [];
  updatedTrip.packingList = updatedTrip.packingList || [];
  updatedTrip.flights = updatedTrip.flights || [];
  updatedTrip.hotelBookings = updatedTrip.hotelBookings || [];
  updatedTrip.collaborators = updatedTrip.collaborators || [];
  updatedTrip.comments = updatedTrip.comments || [];
  updatedTrip.activityLog = updatedTrip.activityLog || [];

  trips[index] = updatedTrip;
  writeTrips(trips);
  res.json(updatedTrip);
});

// Delete trip
app.delete("/api/trips/:id", (req, res) => {
  const trips = readTrips();
  const tripId = req.params.id;
  
  const filtered = trips.filter(t => t.id !== tripId);
  if (trips.length === filtered.length) {
    return res.status(404).json({ error: "Trip not found" });
  }
  
  writeTrips(filtered);
  res.json({ success: true });
});

// AI endpoints

// Generate custom itinerary draft based on destination and preferences
app.post("/api/ai/itinerary", async (req, res) => {
  const { destination, days, preferences } = req.body;
  const { interests, budgetLevel, pace } = preferences || { interests: ["nature", "culture"], budgetLevel: "moderate", pace: "moderate" };

  const prompt = `Generate a full, day-by-day, travel itinerary for ${days} days in ${destination}.
  Preferences:
  - Interests: ${interests.join(", ")}
  - Budget level: ${budgetLevel}
  - Pace: ${pace}
  
  Return the itinerary in JSON format exactly as an array of items representing activities throughout the days.
  Each item in the array MUST match this TypeScript interface structure:
  {
    "dayNumber": number,
    "title": "Clear activity name",
    "category": "food" | "sightseeing" | "transport" | "lodging" | "activity",
    "startTime": "HH:MM",
    "endTime": "HH:MM",
    "location": "Specific place name",
    "notes": "Short descriptive advice, estimated cost, tips, etc.",
    "costEstimate": number,
    "travelTimeToNext": "e.g., '15 mins walking' or '20 mins driving' or '10 mins drive'",
    "travelModeToNext": "walking" | "driving" | "transit"
  }
  Make sure you return a strict JSON array containing only these objects. No markdown wraps or text outer wrapping. Just valid JSON array.`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "List of itinerary activity items",
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: { type: Type.INTEGER },
                title: { type: Type.STRING },
                category: { type: Type.STRING, description: "Category of the activity: food, sightseeing, transport, lodging, or activity" },
                startTime: { type: Type.STRING, description: "Start time in HH:MM format" },
                endTime: { type: Type.STRING, description: "End time in HH:MM format" },
                location: { type: Type.STRING },
                notes: { type: Type.STRING },
                costEstimate: { type: Type.INTEGER },
                travelTimeToNext: { type: Type.STRING },
                travelModeToNext: { type: Type.STRING, description: "walking, driving, or transit" }
              },
              required: ["dayNumber", "title", "category", "startTime", "endTime", "location", "notes", "costEstimate"]
            }
          }
        }
      });

      const responseText = response.text || "[]";
      const parsedItinerary = JSON.parse(responseText);
      return res.json({ itinerary: parsedItinerary });
    } catch (err) {
      console.error("Error generating itinerary via Gemini API:", err);
      // Fallback below
    }
  }

  // Graceful high-quality template-based fallback
  const fallbackItinerary = [
    {
      dayNumber: 1,
      title: `Welcome to ${destination} - Arrival & Orientation`,
      category: "lodging",
      startTime: "10:00",
      endTime: "12:00",
      location: `${destination} Airport / Hotel Check-in`,
      notes: "Arrive at destination, pick up transit passes, check in to hotel and drop off heavy luggage.",
      costEstimate: 80,
      travelTimeToNext: "15 mins walking",
      travelModeToNext: "walking"
    },
    {
      dayNumber: 1,
      title: "Traditional Lunch & Neighbourhood Stroll",
      category: "food",
      startTime: "12:30",
      endTime: "14:30",
      location: "Historical Town Square",
      notes: `Try local specialties and walk around to get familiarized. Ideal for ${interests.join(" & ")}.`,
      costEstimate: 25,
      travelTimeToNext: "10 mins driving",
      travelModeToNext: "driving"
    },
    {
      dayNumber: 1,
      title: "Iconic Viewpoint Sunset & Welcome Dinner",
      category: "sightseeing",
      startTime: "17:00",
      endTime: "21:00",
      location: "Main Viewpoint & Sky Lounge",
      notes: "Watch the golden hour over the city skyline, then celebrate the first night of the trip!",
      costEstimate: 50
    },
    {
      dayNumber: 2,
      title: "Highlight Guided Tour & Secret Hotspots",
      category: "activity",
      startTime: "09:30",
      endTime: "13:00",
      location: "Downtown Cultural Landmark",
      notes: `A deep dive into the local culture and hidden gems. High-paced fun tailored to your ${pace} pace.`,
      costEstimate: 45,
      travelTimeToNext: "20 mins transit",
      travelModeToNext: "transit"
    },
    {
      dayNumber: 2,
      title: "Flea Market & Local Food Market Tasting",
      category: "food",
      startTime: "13:30",
      endTime: "16:00",
      location: "Central Market Hall",
      notes: `Enjoy fresh local products. Perfect for ${interests.includes("food") ? "authentic food lovers!" : "a lively afternoon snack."}`,
      costEstimate: 20
    }
  ];

  return res.json({ itinerary: fallbackItinerary });
});

// Conversational Travel Chat Assistant Endpoint
app.post("/api/ai/tips", async (req, res) => {
  const { messages, context } = req.body;
  const destination = context?.destination || "your destination";
  
  const systemInstruction = `You are "WHERE NEXT Travel AI Assistant", a smart, friendly, and expert travel planner.
  Current Context:
  - Destination: ${destination}
  - Trip budget: $${context?.budget || "N/A"}
  - Travel preferences: ${context?.interests?.join(", ") || "N/A"}
  
  Provide helpful, visual, concise, and incredibly specific advice (neighborhoods, weather tips, gear recommendations, must-eats).
  Use clean Markdown in your response. Keep answers formatted beautifully, conversational, and direct. No corporate jargon.`;

  if (ai) {
    try {
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: systemInstruction,
        }
      });

      // Send the latest message
      const latestMessage = messages[messages.length - 1]?.content || "Hi!";
      const response = await chat.sendMessage({ message: latestMessage });
      return res.json({ reply: response.text });
    } catch (err) {
      console.error("Error in AI tips chatbot via Gemini API:", err);
    }
  }

  // Very specific responses depending on keywords in message for fallback
  const lastMsgLower = (messages[messages.length - 1]?.content || "").toLowerCase();
  let fallbackReply = `### Welcome to ${destination}! 🗺️\n\nI can help you with anything! Ask me about packing lists, local dining spots, hidden gems, or safety tips.\n\n*Try asking: "What should I pack?" or "Best food spots?"*`;

  if (lastMsgLower.includes("pack") || lastMsgLower.includes("weather") || lastMsgLower.includes("wear")) {
    fallbackReply = `### Packing Guide & Weather for ${destination} 🎒🧥\n\nHere is what you should pack for a perfect trip:\n\n1. **Essential Outerwear**: Bring a versatile waterproof windbreaker. Layers are key!\n2. **Footwear**: Sturdy, broken-in walking shoes are an absolute must-have (aim for at least 15k steps/day).\n3. **Power Adapter**: Don't forget your international wall plugs!\n4. **Quick-dry Pack**: A light day-pack with sunscreen, water bottle, and sunglasses.\n\n*Pro tip: Always check the weather forecast 48 hours before boarding!*`;
  } else if (lastMsgLower.includes("food") || lastMsgLower.includes("eat") || lastMsgLower.includes("restaurant") || lastMsgLower.includes("bar")) {
    fallbackReply = `### Culinary Hotspots in ${destination} 🍜🍕🍷\n\nMake sure to check out these delicious culinary hubs:\n\n* **Local Food Hall**: Head to the central market halls for authentic, budget-friendly stalls.\n* **Traditional Dinner**: Reserve a table at a local tavern for home-cooked delicacies (ask for their daily house special!).\n* **Cafe Culture**: Try the local roast specialty coffees along the main pedestrian streets.\n\n*Would you like me to auto-generate a Day-by-Day foodie crawl itinerary for you?*`;
  } else if (lastMsgLower.includes("night") || lastMsgLower.includes("nightlife") || lastMsgLower.includes("club") || lastMsgLower.includes("drinks")) {
    fallbackReply = `### Best Nightlife Districts 🌙🎵🍹\n\nIf you want to experience the local energy at night, check out:\n\n* **The Old Town Quarter**: Cozy wine bars, atmospheric pubs, and live local acoustic sets.\n* **Creative Hub District**: Post-industrial warehouses transformed into microbreweries and hipster rooftop lounges.\n* **Pedestrian Strip**: Perfect for casual hopping, dancing, and meeting other travelers!\n\n*Stay safe, split rides with your group, and keep an eye on your belongings!*`;
  }

  return res.json({ reply: fallbackReply });
});

// Destination and Activity Recommendations
app.post("/api/ai/recommend-activities", async (req, res) => {
  const { destination, preferences } = req.body;
  const interests = preferences?.interests || ["nature", "culture"];

  const prompt = `Recommend 4 unique activities or hidden gem locations in ${destination} for traveler interested in: ${interests.join(", ")}.
  Format the response strictly as a JSON array of 4 items:
  [
    {
      "name": "Activity/Location Name",
      "description": "Short, beautiful 2-sentence description of why it is amazing.",
      "category": "Sightseeing" | "Food" | "Adventure" | "Culture" | "Relaxation",
      "cost": "Free" | "$" | "$$" | "$$$",
      "bestTime": "Morning" | "Afternoon" | "Sunset" | "Night"
    }
  ]
  Return valid JSON only.`;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                category: { type: Type.STRING },
                cost: { type: Type.STRING },
                bestTime: { type: Type.STRING }
              },
              required: ["name", "description", "category", "cost", "bestTime"]
            }
          }
        }
      });
      return res.json({ recommendations: JSON.parse(response.text || "[]") });
    } catch (err) {
      console.error("Error recommending activities:", err);
    }
  }

  // Fallback unique items
  const fallbackRecs = [
    {
      name: "Sunrise Rooftop & Secret Lookout",
      description: "Avoid the afternoon crowds and head here at sunrise. You'll get an absolute 360-degree panoramic view of the skyline and coast with beautiful soft pastel lighting.",
      category: "Sightseeing",
      cost: "Free",
      bestTime: "Morning"
    },
    {
      name: "The Alleyway Gourmet Food Trail",
      description: "A narrow stone passage filled with family-run taverns serving generations-old recipes. Highly recommended by locals who want to dodge the tourist traps.",
      category: "Food",
      cost: "$$",
      bestTime: "Afternoon"
    },
    {
      name: "Wild Coast Hiking & Sea Cave Exploring",
      description: "An incredible cliff-top walk that leads down into secluded rock beaches and natural sea tunnels. Bring high-grip trail boots!",
      category: "Adventure",
      cost: "Free",
      bestTime: "Afternoon"
    },
    {
      name: "Ambient Local Acoustic Music Cellar",
      description: "Descend into a vaulted 17th-century brick cellar where exceptional local musicians gather for candlelight jam sessions. Incredibly cozy vibe.",
      category: "Culture",
      cost: "$",
      bestTime: "Night"
    }
  ];

  return res.json({ recommendations: fallbackRecs });
});

// Vite & Static file setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite development middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WHERE NEXT Server running on http://localhost:${PORT}`);
  });
}

startServer();
