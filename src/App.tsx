/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Compass, Calendar, DollarSign, Users, Plane, Globe, AlertTriangle, CheckSquare,
  ChevronDown, Plus, Moon, Sun, RefreshCw, Volume2, Sparkles, Map, Bell, Eye,
  Phone, Mail, ArrowRight, Shield, Heart, MapPin, Sparkle, Star, Settings, Trash2,
  Search, Lock, User, Ticket, ArrowLeft, LogOut, Check, Send, HelpCircle, MessageSquare,
  Languages, Coins, Zap, Cloud, Facebook, Instagram, Twitter, Linkedin, Car, Ship
} from "lucide-react";
import { Trip, Collaborator, ItineraryItem, Comment, Expense, PackingItem } from "./types";
import ItineraryView from "./components/ItineraryView";
import MapView from "./components/MapView";
import CollabView from "./components/CollabView";
import BudgetView from "./components/BudgetView";
import PackingView from "./components/PackingView";
import AIRecommendations from "./components/AIRecommendations";
import FlightView from "./components/FlightView";
import SocialView from "./components/SocialView";

const COUNTRY_DETAILS_DATABASE: Record<string, {
  capital: string;
  language: string;
  currency: string;
  plugs: string;
  visas: string;
  seasons: string;
  tips: string;
  customs: string[];
}> = {
  "Japan": {
    capital: "Tokyo",
    language: "Japanese",
    currency: "Yen (¥)",
    plugs: "Type A & B (100V, 50/60Hz)",
    visas: "Visa-free for up to 90 days for 68+ countries (US, EU, UK, etc.)",
    seasons: "Spring (Cherry Blossoms, Mar-May) and Autumn (Foliage, Sep-Nov)",
    tips: "Tipping is strictly discouraged and considered disrespectful. Leave no change!",
    customs: ["Take off shoes when entering homes or traditional inns.", "Avoid walking while eating or drinking.", "Stand on the designated side of escalators."]
  },
  "Indonesia": {
    capital: "Jakarta",
    language: "Indonesian (Bahasa)",
    currency: "Rupiah (Rp)",
    plugs: "Type C & F (230V, 50Hz)",
    visas: "Visa-on-arrival (VoA) available for $35 for 90+ countries",
    seasons: "Dry season (Apr-Oct) is the best time for beaches and trekking",
    tips: "Tipping is appreciated but not mandatory. 10% in sit-down restaurants is standard.",
    customs: ["Always use your right hand when giving or receiving items.", "Dress modestly when visiting temples (cover shoulders/knees).", "Remove footwear before entering temples or homes."]
  },
  "Greece": {
    capital: "Athens",
    language: "Greek",
    currency: "Euro (€)",
    plugs: "Type C & F (230V, 50Hz)",
    visas: "Schengen Visa guidelines. Visa-free for US, EU, UK travelers for 90 days",
    seasons: "Late spring (May) and early autumn (Sep-Oct) for perfect mild weather",
    tips: "Rounding up bills or leaving 5-10% is customary for good table service.",
    customs: ["An open-handed 'five' gesture (moutza) is highly offensive.", "Modest wear in churches; no bare knees or bare shoulders.", "Expect late dinners (often starting after 9:00 PM or 10:00 PM)."]
  },
  "Switzerland": {
    capital: "Bern",
    language: "German, French, Italian, Romansh",
    currency: "Swiss Franc (CHF)",
    plugs: "Type J (230V, 50Hz)",
    visas: "Schengen Area guidelines. Visa-free for US, EU, UK for up to 90 days",
    seasons: "Winter (Dec-Mar) for world-class skiing, Summer (Jun-Aug) for scenic hikes",
    tips: "Service charge is legally included, but small rounding up is appreciated.",
    customs: ["Quiet hours are taken very seriously, especially on Sundays.", "Recycling is strict; follow public disposal color codes.", "Always greet shop owners and bus drivers politely."]
  },
  "USA": {
    capital: "Washington, D.C.",
    language: "English",
    currency: "US Dollar ($)",
    plugs: "Type A & B (120V, 60Hz)",
    visas: "ESTA (Visa Waiver Program) for eligible countries; otherwise tourist visa",
    seasons: "Spring (Apr-Jun) and Autumn (Sep-Nov) are generally comfortable nationwide",
    tips: "Standard tipping is 15% to 20% in sit-down restaurants, taxi drivers, and bartenders.",
    customs: ["Sales tax is rarely included on price tags; added at checkout.", "Be punctual; schedules are followed very strictly.", "Jaywalking is illegal and enforced in major cities."]
  },
  "Peru": {
    capital: "Lima",
    language: "Spanish, Quechua, Aymara",
    currency: "Sol (S/.)",
    plugs: "Type A & C (220V, 60Hz)",
    visas: "Visa-free for tourism for citizens of North America, EU, and South America",
    seasons: "Dry winter season (May-Sep) is optimal for Machu Picchu hikes",
    tips: "A small tip of 10% is standard in tourist spots. Tip local guides/porters directly.",
    customs: ["Haggling in artisanal markets is normal and expected.", "Acclimatize for altitude sickness in Cusco before hiking.", "Always ask before taking pictures of locals in traditional clothes."]
  },
  "Morocco": {
    capital: "Rabat",
    language: "Arabic, Berber, French",
    currency: "Dirham (MAD)",
    plugs: "Type C & E (220V, 50Hz)",
    visas: "Visa-free for up to 90 days for citizens of US, EU, UK, Canada, Australia",
    seasons: "Spring (mid-Mar to May) or Autumn (Sep-Nov) for mild, lovely desert trips",
    tips: "10% is highly appreciated in restaurants. Keep small coins (dirhams) for tips.",
    customs: ["Dress conservatively, especially when visiting religious sites or rural zones.", "Accept tea when offered by shopkeepers; it is a sign of hospitality.", "Do not eat with your left hand."]
  },
  "Iceland": {
    capital: "Reykjavík",
    language: "Icelandic",
    currency: "Króna (ISK)",
    plugs: "Type C & F (230V, 50Hz)",
    visas: "Schengen Area guidelines. Visa-free for up to 90 days for US, EU, UK",
    seasons: "Summer (Jun-Aug) for midnight sun & puffins, Winter (Oct-Mar) for northern lights",
    tips: "Tipping is not customary as service charge is included in the bills.",
    customs: ["Shower thoroughly naked before entering public geothermal thermal baths.", "Do not buy bottled water; tap water is pristine and free.", "Never drive off-road under any circumstances."]
  }
};

const getCountryDetails = (locationName: string) => {
  const normalized = locationName.toLowerCase();
  for (const country in COUNTRY_DETAILS_DATABASE) {
    if (normalized.includes(country.toLowerCase())) {
      return { country, ...COUNTRY_DETAILS_DATABASE[country] };
    }
  }
  return {
    country: locationName.split(',').pop()?.trim() || "Destination",
    capital: "Local Capital Hub",
    language: "Official Native Language",
    currency: "Local Currency",
    plugs: "Standard plug types (bring an adapter)",
    visas: "Check eVisa eligibility 3 weeks prior to flight",
    seasons: "Varies by province; pack multiple light layers",
    tips: "10% is standard in hotel restaurants; tipping taxi drivers is optional.",
    customs: [
      "Dress respectfully in sacred monuments and historic temples.",
      "Register traveler emergency contacts with your embassy.",
      "Keep a printed photocopy of passport and visa documents."
    ]
  };
};

const EXPLORE_DESTINATIONS = [
  {
    id: "kyoto",
    name: "Kyoto, Japan",
    tagline: "Historic wooden temples & bamboo pathways",
    description: "Step into historic wooden teahouses, mossy temples, and towering bamboo forests. Kyoto represents the cultural soul of Japan, where ancient geisha districts and traditional tea ceremonies live alongside modern hospitality.",
    category: "Culture",
    cost: "$$",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800",
    details: {
      budget: "Plan for $120–$250/day. High-speed rail passes (JR Pass) and eating local set lunches keep costs moderate.",
      stay: "Gion District (boutique ryokan wooden inns) or Shimogyo-ku (modern minimalist hotels close to central transit).",
      location: "Central Honshu Island, surrounded by beautiful forested hillsides. Home to over 1,600 historic Buddhist temples.",
      travel: "Excellent city bus lines & subways. High-speed bullet train (Shinkansen) connects to Tokyo in 2 hours and Osaka in 30 minutes."
    }
  },
  {
    id: "bali",
    name: "Bali, Indonesia",
    tagline: "Lush rice terraces & marine adventures",
    description: "Vibrant volcanic hillsides, terraced rice paddies, pristine diving coral reefs, and ancient cliffside temples. The ultimate tropical sanctuary for outdoor adventure, surfing, and deep wellness retreats.",
    category: "Beach",
    cost: "$",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
    details: {
      budget: "Highly budget-friendly at $40–$100/day. Street markets (Warungs) serve incredible freshly prepared meals for $2–$5.",
      stay: "Ubud (jungle villas, spiritual ashrams, yoga retreats) or Seminyak/Canggu (chic beach front surf lodges).",
      location: "Lies in the westernmost end of the Lesser Sunda Islands, between Java and Lombok.",
      travel: "Scooter rental is highly popular but requires high focus. Hiring private English-speaking drivers is cheap and extremely safe."
    }
  },
  {
    id: "santorini",
    name: "Santorini, Greece",
    tagline: "Whitewashed cliffs & magical sunset views",
    description: "Iconic steep caldera cliffs layered with whitewashed cubic houses and blue-domed cathedrals, set against the infinite cobalt blue of the southern Aegean Sea. Renowned for its world-class golden sunsets and rich volcanic wines.",
    category: "Beach",
    cost: "$$$",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
    details: {
      budget: "Premium tier costing $250–$600+/day. Visiting during the shoulder seasons (May/September) provides identical sunshine at 40% lower rates.",
      stay: "Oia (ultra-luxury sunset infinity cave pools) or Fira/Imerovigli (convenient center with gorgeous cliff-side access).",
      location: "An archipelago in the southern Aegean Sea, about 200 km southeast of the Greek mainland.",
      travel: "Frequent local public buses connect Fira to beaches. ATV/quad rentals are fun for exploring outlying wineries."
    }
  },
  {
    id: "swissalps",
    name: "Swiss Alps, Switzerland",
    tagline: "High peaks, crystalline lakes & cozy cabins",
    description: "Crystalline glacial lakes, sheer snow-capped alpine peaks, and flower-filled meadows. Perfect for legendary winter ski chalets and epic high-altitude hiking paths under the shadow of the Matterhorn.",
    category: "Mountain",
    cost: "$$$",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800",
    details: {
      budget: "Expensive at $200–$400/day. Buying grocery picnic meals and a Swiss Travel Pass (covering trains and cable cars) significantly reduces costs.",
      stay: "Zermatt (car-free alpine hub with direct Matterhorn views) or Grindelwald (nestled beneath the towering north face of the Eiger).",
      location: "Stretches across Switzerland, Italy, France, and Austria, with Switzerland hosting the most majestic peaks.",
      travel: "World's most punctual train network! Scenic cogwheel railways, alpine cable cars, and postal buses reach every single high village."
    }
  },
  {
    id: "nyc",
    name: "New York City, USA",
    tagline: "Skyscrapers, Broadway lights & food havens",
    description: "A fast-paced global epicenter of fashion, theater, art, and finance. Walk through the giant lights of Broadway, explore Central Park's winding paths, and experience the cultural melting pot of diverse boroughs.",
    category: "City",
    cost: "$$$",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800",
    details: {
      budget: "Expect $180–$350/day. Leverage free museum entry days and grab cheap, legendary New York dollar-slice pizzas.",
      stay: "Midtown Manhattan (ideal for first-time sightseeing) or Williamsburg Brooklyn (indie boutiques, vintage shops, hipster vibes).",
      location: "Located at the mouth of the Hudson River in southernmost New York State, bordering the Atlantic.",
      travel: "The massive NYC Subway system runs 24/7 and is the cheapest, fastest way around. Walking is the absolute best way to absorb local street details."
    }
  },
  {
    id: "machupicchu",
    name: "Machu Picchu, Peru",
    tagline: "Lost city of the Incas hidden in the clouds",
    description: "Perched majestically high in the Andes, the legendary lost citadel of the Incas. Surrounded by lush, razor-thin green peak canyons, shrouded in dramatic morning mist and historical magic.",
    category: "Adventure",
    cost: "$$",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1509024644558-2f56ce76c490?w=800",
    details: {
      budget: "Moderate at $100–$180/day. Buying your official archeological entry passes and Inca Trail permits months in advance is essential.",
      stay: "Aguas Calientes (town right below the ruins with hot springs) or Cusco (gorgeous colonial mountain city for high altitude acclimatization).",
      location: "Located in the Cusco Region, Urubamba Province, above the Sacred Valley in southern Peru.",
      travel: "Take the panoramic PeruRail train from Ollantaytambo, or challenge yourself with the classic 4-day high-altitude guided Inca Trail trek."
    }
  },
  {
    id: "marrakech",
    name: "Marrakech, Morocco",
    tagline: "Bustling terracotta souks & secret riad gardens",
    description: "Vibrant medieval markets filled with colorful textiles, spices, and copper lanterns. Experience snake charmers at Jemaa el-Fnaa square and seek refuge in beautiful red-clay riads with internal fountain courtyards.",
    category: "Culture",
    cost: "$",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=800",
    details: {
      budget: "Very affordable at $50–$110/day. Authentic tagines, fresh couscous, and mint tea are exceptionally cheap.",
      stay: "Medina Riad (historic courtyard mansions with plunge pools) or Gueliz (modern French-influenced district with upscale cafes).",
      location: "Situated north of the foothills of the snow-capped High Atlas Mountains in western Morocco.",
      travel: "The narrow streets of the Medina are walking-only. Negotiate fixed fares with colorful 'Petit Taxis' before getting inside."
    }
  },
  {
    id: "reykjavik",
    name: "Reykjavík, Iceland",
    tagline: "Geothermal healing lagoons & glowing aurora",
    description: "The world's northernmost capital, acting as the gateway to volcanic active geysers, majestic black sand beaches, and deep blue glaciers. Cozy colored iron rooftops and a booming local live music scene.",
    category: "Mountain",
    cost: "$$$",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800",
    details: {
      budget: "Expensive at $180–$320/day. Cooking in shared campervan kitchens and filling water bottles from pure streams keeps costs down.",
      stay: "Downtown 101 Reykjavík (historic pedestrian streets, craft breweries) or Vesturbær (close to the shoreline and geothermal swimming pools).",
      location: "Located in southwestern Iceland, on the southern shore of Faxaflói Bay.",
      travel: "Renting a 4WD vehicle is highly recommended for exploring the Golden Circle and South Coast ring roads safely."
    }
  }
];

export default function App() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState<string>("");
  const [activeDay, setActiveDay] = useState<number>(1);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  
  // App-wide tabs
  const [activeTab, setActiveTab] = useState<"itinerary" | "map" | "collab" | "budget" | "packing" | "ai" | "flights" | "social">("itinerary");

  // Multi-user & Role state simulation
  const [currentUser, setCurrentUser] = useState<Collaborator>({
    id: "collab-1",
    name: "Amit (You)",
    email: "amit@wherenext.com",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
    role: "owner",
    status: "online"
  });

  // Offline simulation state
  const [isOffline, setIsOffline] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"synced" | "syncing" | "pending-sync">("synced");

  // Alert simulation banner
  const [alertBanner, setAlertBanner] = useState<string | null>(null);

  // New trip modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTripName, setNewTripName] = useState("");
  const [newTripDest, setNewTripDest] = useState("");
  const [newTripStart, setNewTripStart] = useState("2026-08-10");
  const [newTripEnd, setNewTripEnd] = useState("2026-08-15");
  const [newTripBudget, setNewTripBudget] = useState("5000");

  // Free quote / AI custom tour modal
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteDest, setQuoteDest] = useState("");
  const [quoteDays, setQuoteDays] = useState("6");
  const [quoteBudget, setQuoteBudget] = useState("4500");
  const [quoteName, setQuoteName] = useState("");
  const [isGeneratingQuote, setIsGeneratingQuote] = useState(false);

  // User Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("wherenext_is_logged_in") === "true";
  });
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authVibe, setAuthVibe] = useState<"Backpacker" | "Luxury" | "Nature" | "Food">("Backpacker");

  // Interactive Booking Widget State
  const [bookingTab, setBookingTab] = useState<"flights" | "hotels" | "cars" | "cruises">("flights");
  const [bookingFrom, setBookingFrom] = useState("New York (JFK)");
  const [bookingTo, setBookingTo] = useState("Kyoto, Japan");
  const [bookingDepart, setBookingDepart] = useState("2026-09-12");
  const [bookingReturn, setBookingReturn] = useState("2026-09-24");
  const [bookingAdults, setBookingAdults] = useState(1);
  const [bookingChildren, setBookingChildren] = useState(0);

  // Search and Location Explore State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilterChip, setActiveFilterChip] = useState<"All" | "Beach" | "Mountain" | "City" | "Culture" | "Adventure">("All");
  const [selectedExploreItem, setSelectedExploreItem] = useState<any | null>(null);

  // Floating Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatSearchValue, setChatSearchValue] = useState("");
  const [chatBotMessages, setChatBotMessages] = useState<{ sender: 'user' | 'assistant'; content: string }[]>([
    { sender: 'assistant', content: "Welcome! I'm your global AI travel assistant ✈️. Pick an option below or type custom questions about budget, where to stay, geographical locations, or travel routes!" }
  ]);
  const [chatbotLoading, setChatbotLoading] = useState(false);

  // Active Trip Settings Modal State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editTripName, setEditTripName] = useState("");
  const [editTripDest, setEditTripDest] = useState("");
  const [editTripStart, setEditTripStart] = useState("");
  const [editTripEnd, setEditTripEnd] = useState("");
  const [editTripBudget, setEditTripBudget] = useState("");
  const [editTripCover, setEditTripCover] = useState("");

  // Load trips on mount
  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await fetch("/api/trips");
      const data = await response.json();
      if (data && data.length > 0) {
        setTrips(data);
        // Default select first trip if none active
        if (!selectedTripId) {
          setSelectedTripId(data[0].id);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch trips from server, initializing client fallback cache:", err);
      // Fallback cache logic if server not yet started or offline
      const cached = localStorage.getItem("wherenext_trips_cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        setTrips(parsed);
        if (parsed.length > 0) setSelectedTripId(parsed[0].id);
      }
    }
  };

  // Handle Custom Authentication - Sign In
  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) {
      triggerAlertNotification("❌ Please fill in all required fields.");
      return;
    }

    // Read users list from localStorage or use mock Amit
    const registeredUsersStr = localStorage.getItem("wherenext_registered_users");
    const registeredUsers = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];
    
    // Check if matching user exists
    const matchedUser = registeredUsers.find(
      (u: any) => u.email.toLowerCase() === authEmail.toLowerCase() && u.password === authPassword
    );

    if (matchedUser) {
      const activeUser: Collaborator = {
        id: matchedUser.id,
        name: matchedUser.name,
        email: matchedUser.email,
        avatar: matchedUser.avatar,
        role: "owner",
        status: "online"
      };
      setCurrentUser(activeUser);
      setIsLoggedIn(true);
      localStorage.setItem("wherenext_is_logged_in", "true");
      localStorage.setItem("wherenext_current_user", JSON.stringify(activeUser));
      triggerAlertNotification(`👋 Welcome back, ${matchedUser.name}! Successfully authenticated.`);
    } else if (authEmail.toLowerCase() === "amit@wherenext.com" && authPassword === "password") {
      // Allow default Amit fallback
      const activeUser: Collaborator = {
        id: "collab-1",
        name: "Amit (You)",
        email: "amit@wherenext.com",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
        role: "owner",
        status: "online"
      };
      setCurrentUser(activeUser);
      setIsLoggedIn(true);
      localStorage.setItem("wherenext_is_logged_in", "true");
      localStorage.setItem("wherenext_current_user", JSON.stringify(activeUser));
      triggerAlertNotification("👋 Welcome back, Amit! Demo profile successfully loaded.");
    } else {
      triggerAlertNotification("❌ Invalid credentials. Hint: use 'amit@wherenext.com' / 'password' or register an account!");
    }
  };

  // Handle Custom Authentication - Create Account (Sign Up)
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authName.trim() || !authEmail.trim() || !authPassword.trim()) {
      triggerAlertNotification("❌ Please complete all registration fields.");
      return;
    }
    if (authPassword !== authConfirmPassword) {
      triggerAlertNotification("❌ Passwords do not match. Please verify.");
      return;
    }

    const registeredUsersStr = localStorage.getItem("wherenext_registered_users");
    const registeredUsers = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];

    // Check if email already taken
    const exists = registeredUsers.some((u: any) => u.email.toLowerCase() === authEmail.toLowerCase());
    if (exists || authEmail.toLowerCase() === "amit@wherenext.com") {
      triggerAlertNotification("❌ Email already registered. Try signing in!");
      return;
    }

    // Determine avatar based on selected style vibe
    let avatarUrl = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"; // default
    if (authVibe === "Luxury") avatarUrl = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100";
    else if (authVibe === "Nature") avatarUrl = "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100";
    else if (authVibe === "Food") avatarUrl = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100";

    const newUserId = "user-" + Date.now();
    const newUser = {
      id: newUserId,
      name: authName,
      email: authEmail,
      password: authPassword,
      avatar: avatarUrl,
      vibe: authVibe
    };

    const updatedUsers = [...registeredUsers, newUser];
    localStorage.setItem("wherenext_registered_users", JSON.stringify(updatedUsers));

    const activeUser: Collaborator = {
      id: newUserId,
      name: `${authName} (You)`,
      email: authEmail,
      avatar: avatarUrl,
      role: "owner",
      status: "online"
    };

    setCurrentUser(activeUser);
    setIsLoggedIn(true);
    localStorage.setItem("wherenext_is_logged_in", "true");
    localStorage.setItem("wherenext_current_user", JSON.stringify(activeUser));
    
    triggerAlertNotification(`🎉 Congratulations ${authName}! Your '${authVibe}' account is ready. Adventure starts now.`);
  };

  // Handle Log Out
  const handleLogOut = () => {
    setIsLoggedIn(false);
    localStorage.setItem("wherenext_is_logged_in", "false");
    localStorage.removeItem("wherenext_current_user");
    triggerAlertNotification("🔒 Logged out successfully. Your travel keys have been locked.");
  };

  // Load persistent user session on mount if existing
  useEffect(() => {
    const cachedUser = localStorage.getItem("wherenext_current_user");
    if (cachedUser) {
      try {
        setCurrentUser(JSON.parse(cachedUser));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  // Handle Chatbot Quick Ask (Budget, Stay, Location, Travel)
  const handleChatbotQuickAsk = (topic: 'budget' | 'stay' | 'location' | 'travel') => {
    // Determine target destination
    const activeDest = selectedExploreItem || EXPLORE_DESTINATIONS.find(d => d.name.toLowerCase().includes(searchQuery.toLowerCase())) || EXPLORE_DESTINATIONS[0];
    let reply = "";

    if (topic === "budget") {
      reply = `💰 **Budget details for ${activeDest.name}:**\n\n${activeDest.details.budget}\n\n*General Index:* **${activeDest.cost}** / Average local lodging sits around $100–$250/night, and dining is reasonably flexible.\n\n*Splitting Expenses:* Use our **Budget & Expense** tab inside the dashboard to split payments with co-travelers in real-time!`;
    } else if (topic === "stay") {
      reply = `🏨 **Stay recommendations for ${activeDest.name}:**\n\n${activeDest.details.stay}\n\n*Booking Advice:* Always secure bookings 3–4 months in advance. Try looking for local neighborhood boutiques rather than corporate suites for an authentic local stay!`;
    } else if (topic === "location") {
      reply = `📍 **Geographical landscape of ${activeDest.name}:**\n\n${activeDest.details.location}\n\n*Vibe Rating:* **${activeDest.category}** tour (Rated **${activeDest.rating} ⭐** by global travelers). ${activeDest.tagline}.`;
    } else if (topic === "travel") {
      reply = `✈️ **Travel pathways & Transit guidelines for ${activeDest.name}:**\n\n${activeDest.details.travel}\n\n*Pro-tip:* Look up public rail passes before landing! They will save you up to 50% compared to hourly point-to-point tickets.`;
    }

    setChatBotMessages(prev => [
      ...prev,
      { sender: "user", content: `Tell me about the ${topic} specifications for ${activeDest.name}.` },
      { sender: "assistant", content: reply }
    ]);
  };

  // Handle Chatbot Message Input Submission
  const handleChatbotMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatSearchValue.trim()) return;

    const userMessageText = chatSearchValue;
    setChatSearchValue("");
    
    setChatBotMessages(prev => [
      ...prev,
      { sender: "user", content: userMessageText }
    ]);

    setChatbotLoading(true);

    // Dynamic keyword checks
    const lower = userMessageText.toLowerCase();
    const activeDest = selectedExploreItem || EXPLORE_DESTINATIONS.find(d => d.name.toLowerCase().includes(searchQuery.toLowerCase())) || EXPLORE_DESTINATIONS[0];

    // Check if keyword matches budget, stay, location, travel, or flight
    if (lower.includes("budget") || lower.includes("cost") || lower.includes("price") || lower.includes("dollar") || lower.includes("money") || lower.includes("split")) {
      setTimeout(() => {
        setChatBotMessages(prev => [
          ...prev,
          { 
            sender: "assistant", 
            content: `💰 **AI Budget Digest for ${activeDest.name}:**\n\n${activeDest.details.budget}\n\n*Advice:* Track custom currency codes and divide costs easily using our **Budget & Expense** module inside active itineraries.` 
          }
        ]);
        setChatbotLoading(false);
      }, 700);
    } else if (lower.includes("stay") || lower.includes("hotel") || lower.includes("hostel") || lower.includes("airbnb") || lower.includes("room") || lower.includes("bed")) {
      setTimeout(() => {
        setChatBotMessages(prev => [
          ...prev,
          { 
            sender: "assistant", 
            content: `🏨 **AI Stay Report for ${activeDest.name}:**\n\n${activeDest.details.stay}\n\n*Concierge tip:* Choose hostels for high collaboration potential, or historic boutiques (ryokans/riads) to experience authentic architecture.` 
          }
        ]);
        setChatbotLoading(false);
      }, 700);
    } else if (lower.includes("location") || lower.includes("where") || lower.includes("place") || lower.includes("geography") || lower.includes("map")) {
      setTimeout(() => {
        setChatBotMessages(prev => [
          ...prev,
          { 
            sender: "assistant", 
            content: `📍 **AI Location Overview for ${activeDest.name}:**\n\n${activeDest.details.location}\n\n*Character:* It is categorized as a prime **${activeDest.category}** destination. Beautiful landmarks await!` 
          }
        ]);
        setChatbotLoading(false);
      }, 700);
    } else if (lower.includes("travel") || lower.includes("transit") || lower.includes("bus") || lower.includes("train") || lower.includes("car") || lower.includes("fly") || lower.includes("flight")) {
      setTimeout(() => {
        setChatBotMessages(prev => [
          ...prev,
          { 
            sender: "assistant", 
            content: `✈️ **AI Travel Route Advice for ${activeDest.name}:**\n\n${activeDest.details.travel}\n\n*Pathways:* Check the **Flight & Travel Updates** tab in the main trip planner to log real-time airline flight schedules and terminal codes.` 
          }
        ]);
        setChatbotLoading(false);
      }, 700);
    } else {
      // Use real Express /api/ai/tips backend endpoint for smart LLM generation if available
      try {
        const response = await fetch("/api/ai/tips", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [{ content: userMessageText }],
            context: {
              destination: activeDest.name,
              budget: activeTrip ? activeTrip.budget.total : 5000,
              interests: [activeDest.category.toLowerCase()]
            }
          })
        });
        const data = await response.json();
        if (data && data.reply) {
          setChatBotMessages(prev => [
            ...prev,
            { sender: "assistant", content: data.reply }
          ]);
        } else {
          setChatBotMessages(prev => [
            ...prev,
            { sender: "assistant", content: `🌍 **WHERE NEXT Concierge:** That's a great question about **${activeDest.name}**! For specific plans, I highly suggest checking out local guides or activating our AI re-generation tool in the active itinerary board.` }
          ]);
        }
      } catch (err) {
        console.error(err);
        setChatBotMessages(prev => [
          ...prev,
          { sender: "assistant", content: `🌍 **WHERE NEXT Concierge:** That's a great question about **${activeDest.name}**! For specific plans, I highly suggest checking out local guides or activating our AI re-generation tool in the active itinerary board.` }
        ]);
      } finally {
        setChatbotLoading(false);
      }
    }
  };

  // Synchronize trips to database or local storage cache
  const updateActiveTrip = async (updatedTrip: Trip) => {
    // 1. Update client-side local React state first for zero-latency fluid renders
    const updatedTrips = trips.map(t => t.id === updatedTrip.id ? updatedTrip : t);
    setTrips(updatedTrips);
    localStorage.setItem("wherenext_trips_cache", JSON.stringify(updatedTrips));

    // 2. Synchronize to Express backend if online
    if (isOffline) {
      setSyncStatus("pending-sync");
    } else {
      setSyncStatus("syncing");
      try {
        const response = await fetch(`/api/trips/${updatedTrip.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedTrip)
        });
        if (response.ok) {
          setSyncStatus("synced");
        } else {
          setSyncStatus("pending-sync");
        }
      } catch (err) {
        console.error("Sync error, queued for offline recovery:", err);
        setSyncStatus("pending-sync");
      }
    }
  };

  const activeTrip = trips.find(t => t.id === selectedTripId);

  // Sync active trip fields to settings state when it changes
  useEffect(() => {
    if (activeTrip) {
      setEditTripName(activeTrip.name);
      setEditTripDest(activeTrip.destination);
      setEditTripStart(activeTrip.startDate);
      setEditTripEnd(activeTrip.endDate);
      setEditTripBudget(activeTrip.budget.total.toString());
      setEditTripCover(activeTrip.coverImage || "");
    }
  }, [selectedTripId, activeTrip?.id]);

  // Handle saving the modified active trip settings
  const handleSaveTripSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip) return;

    const budgetVal = parseFloat(editTripBudget) || activeTrip.budget.total;
    const oldBudgetTotal = activeTrip.budget.total || 1;
    const ratio = budgetVal / oldBudgetTotal;

    const updatedCategories = {
      lodging: Math.round((activeTrip.budget.categories?.lodging || 1200) * ratio),
      food: Math.round((activeTrip.budget.categories?.food || 800) * ratio),
      activities: Math.round((activeTrip.budget.categories?.activities || 600) * ratio),
      transport: Math.round((activeTrip.budget.categories?.transport || 300) * ratio),
      misc: Math.round((activeTrip.budget.categories?.misc || 100) * ratio)
    };

    const updatedTrip: Trip = {
      ...activeTrip,
      name: editTripName,
      destination: editTripDest,
      startDate: editTripStart,
      endDate: editTripEnd,
      coverImage: editTripCover || activeTrip.coverImage,
      budget: {
        total: budgetVal,
        categories: updatedCategories
      },
      activityLog: [
        {
          id: "log-" + Date.now(),
          tripId: activeTrip.id,
          user: currentUser.name,
          action: `updated tour settings (renamed to '${editTripName}', adjusted budget to $${budgetVal.toLocaleString()})`,
          timestamp: new Date().toISOString()
        },
        ...activeTrip.activityLog
      ]
    };

    updateActiveTrip(updatedTrip);
    setShowSettingsModal(false);
    triggerAlertNotification("⚙️ Settings updated successfully! Active holiday specifications have been synchronised.");
  };

  // Handle deleting the current active trip
  const handleDeleteActiveTrip = () => {
    if (trips.length <= 1) {
      triggerAlertNotification("❌ Deletion rejected: You must keep at least one active travel itinerary.");
      return;
    }
    if (!activeTrip) return;

    const remainingTrips = trips.filter(t => t.id !== activeTrip.id);
    const newActiveId = remainingTrips[0].id;

    setTrips(remainingTrips);
    setSelectedTripId(newActiveId);
    localStorage.setItem("wherenext_trips_cache", JSON.stringify(remainingTrips));

    if (!isOffline) {
      fetch(`/api/trips/${activeTrip.id}`, {
        method: "DELETE"
      }).catch(err => console.error("Error deleting trip on server:", err));
    }

    setShowSettingsModal(false);
    triggerAlertNotification(`🗑️ Successfully deleted '${activeTrip.name}' and loaded alternative itinerary.`);
  };

  // Toggle offline simulator mode
  const handleToggleOffline = () => {
    if (isOffline) {
      // Transitioning to online: trigger cloud syncing animation
      setIsOffline(false);
      setSyncStatus("syncing");
      setTimeout(() => {
        // Trigger push sync of current cache
        if (activeTrip) {
          updateActiveTrip(activeTrip);
        }
        setSyncStatus("synced");
        triggerAlertNotification("✨ Sync restored successfully! All offline edits are now secured in the cloud.");
      }, 1500);
    } else {
      setIsOffline(true);
      setSyncStatus("pending-sync");
      triggerAlertNotification("⚠️ Offline Mode enabled. All modifications are cached locally and will sync when reconnected.");
    }
  };

  // Switch Active Collaborator Role Simulation
  const handleSwitchActiveCollab = (collabId: string) => {
    if (!activeTrip) return;
    const selected = activeTrip.collaborators.find(c => c.id === collabId);
    if (selected) {
      setCurrentUser(selected);
      triggerAlertNotification(`👤 Character switch: Switched active profile to ${selected.name} (${selected.role.toUpperCase()})`);
    }
  };

  // Change collaborator permission levels (simulate Owner control)
  const handleChangeUserRole = (collabId: string, role: 'owner' | 'editor' | 'viewer') => {
    if (!activeTrip) return;
    const updatedCollabs = activeTrip.collaborators.map(c => 
      c.id === collabId ? { ...c, role } : c
    );
    const updatedTrip = {
      ...activeTrip,
      collaborators: updatedCollabs,
      activityLog: [
        {
          id: "log-" + Date.now(),
          tripId: activeTrip.id,
          user: currentUser.name,
          action: `updated permissions of ${activeTrip.collaborators.find(c => c.id === collabId)?.name} to ${role}`,
          timestamp: new Date().toISOString()
        },
        ...activeTrip.activityLog
      ]
    };
    updateActiveTrip(updatedTrip);
  };

  // Add Comment simulator
  const handleAddComment = (itemId: string, content: string) => {
    if (!activeTrip) return;
    const newComment: Comment = {
      id: "comment-" + Date.now(),
      itemId: itemId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      content: content,
      timestamp: new Date().toISOString()
    };

    const updatedTrip = {
      ...activeTrip,
      comments: [newComment, ...activeTrip.comments]
    };
    updateActiveTrip(updatedTrip);
  };

  // Clone external public trip blueprint to personal list
  const handleClonePublicTrip = (clonedTripData: Trip) => {
    setTrips(prev => [...prev, clonedTripData]);
    setSelectedTripId(clonedTripData.id);
    localStorage.setItem("wherenext_trips_cache", JSON.stringify([...trips, clonedTripData]));

    // Send to server
    if (!isOffline) {
      fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clonedTripData)
      });
    }
  };

  // Create new manual trip
  const handleCreateNewTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripName.trim() || !newTripDest.trim()) return;

    const newTripId = "trip-" + Date.now();
    const newTripObj: Trip = {
      id: newTripId,
      name: newTripName,
      destination: newTripDest,
      startDate: newTripStart,
      endDate: newTripEnd,
      budget: {
        total: parseFloat(newTripBudget) || 3000,
        categories: { lodging: 1200, food: 800, activities: 600, transport: 300, misc: 100 }
      },
      status: "upcoming",
      coverImage: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200",
      preferences: {
        interests: ["nature", "culture"],
        budgetLevel: "moderate",
        pace: "moderate"
      },
      collaborators: [
        { id: "collab-1", name: `${currentUser.name} (You)`, email: currentUser.email, avatar: currentUser.avatar, role: "owner", status: "online" },
        { id: "collab-2", name: "Chloe", email: "chloe@wherenext.com", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", role: "editor", status: "online" }
      ],
      itinerary: [],
      expenses: [],
      packingList: [],
      flights: [],
      activityLog: [
        {
          id: "log-" + Date.now(),
          tripId: newTripId,
          user: currentUser.name,
          action: "Created the trip to " + newTripDest,
          timestamp: new Date().toISOString()
        }
      ],
      comments: []
    };

    setTrips(prev => [...prev, newTripObj]);
    setSelectedTripId(newTripId);
    setShowCreateModal(false);

    // Save
    if (isOffline) {
      setSyncStatus("pending-sync");
    } else {
      fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTripObj)
      });
    }

    // Reset Form
    setNewTripName("");
    setNewTripDest("");
  };

  // Generate high-end quote / custom tour from Traveloza AI
  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteDest.trim()) return;

    setIsGeneratingQuote(true);
    const destination = quoteDest;
    const name = quoteName.trim() || `Luxury ${destination} Getaway`;
    const daysCount = parseInt(quoteDays) || 5;
    const budgetVal = parseFloat(quoteBudget) || 4000;

    const newTripId = "trip-" + Date.now();

    // Pick a gorgeous cover image based on name/destination keywords
    let coverImg = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200"; // Default tropical
    const destLower = destination.toLowerCase();
    if (destLower.includes("japan") || destLower.includes("kyoto") || destLower.includes("tokyo")) {
      coverImg = "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200";
    } else if (destLower.includes("iceland") || destLower.includes("nordic") || destLower.includes("cold")) {
      coverImg = "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200";
    } else if (destLower.includes("lisbon") || destLower.includes("portugal") || destLower.includes("spain")) {
      coverImg = "https://images.unsplash.com/photo-1509840144524-a297052f015a?w=1200";
    } else if (destLower.includes("turkey") || destLower.includes("cappadocia") || destLower.includes("istanbul")) {
      coverImg = "https://images.unsplash.com/photo-1527838832700-50592524df75?w=1200";
    } else if (destLower.includes("swiss") || destLower.includes("alp") || destLower.includes("mountain")) {
      coverImg = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200";
    }

    // Default basic empty itinerary
    let generatedItinerary: ItineraryItem[] = [];

    if (!isOffline) {
      try {
        const response = await fetch("/api/ai/itinerary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination,
            days: daysCount,
            preferences: { interests: ["nature", "culture", "food"], budgetLevel: "moderate", pace: "moderate" }
          })
        });
        const data = await response.json();
        if (data && data.itinerary) {
          // Map generated items to contain tripId and full format
          generatedItinerary = data.itinerary.map((item: any, idx: number) => ({
            id: `item-quote-${idx}-${Date.now()}`,
            tripId: newTripId,
            ...item
          }));
        }
      } catch (err) {
        console.warn("AI Quote generator error, using premium template:", err);
      }
    }

    // If failed or offline, generate default template stops
    if (generatedItinerary.length === 0) {
      for (let dayNum = 1; dayNum <= daysCount; dayNum++) {
        generatedItinerary.push({
          id: `item-quote-fallback-1-${dayNum}-${Date.now()}`,
          tripId: newTripId,
          dayNumber: dayNum,
          title: dayNum === 1 ? `Arrive in ${destination} & Check-in` : `Explore ${destination} Cultural Treasures`,
          category: dayNum === 1 ? "lodging" : "sightseeing",
          startTime: "09:30",
          endTime: "13:00",
          location: `${destination} Central Hub`,
          notes: `Spend day ${dayNum} exploring the best view spots, historical architecture, and premium local dining. Recommended by Traveloza.`,
          costEstimate: dayNum === 1 ? 150 : 50
        });
        generatedItinerary.push({
          id: `item-quote-fallback-2-${dayNum}-${Date.now()}`,
          tripId: newTripId,
          dayNumber: dayNum,
          title: `Evening Fine Dining & Scenic Sunset stroll`,
          category: "food",
          startTime: "18:00",
          endTime: "21:00",
          location: `Central ${destination} Waterfront`,
          notes: `Indulge in authentic local food recommended by our concierge team. Soak in the stunning holiday ambiance.`,
          costEstimate: 80
        });
      }
    }

    const startStr = new Date().toISOString().split('T')[0];
    const endStr = new Date(Date.now() + (daysCount - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newTripObj: Trip = {
      id: newTripId,
      name,
      destination,
      startDate: startStr,
      endDate: endStr,
      budget: {
        total: budgetVal,
        categories: { lodging: Math.round(budgetVal * 0.4), food: Math.round(budgetVal * 0.25), activities: Math.round(budgetVal * 0.2), transport: Math.round(budgetVal * 0.1), misc: Math.round(budgetVal * 0.05) }
      },
      status: "upcoming",
      coverImage: coverImg,
      preferences: {
        interests: ["nature", "culture", "food"],
        budgetLevel: "moderate",
        pace: "moderate"
      },
      collaborators: [
        { id: "collab-1", name: `${currentUser.name} (You)`, email: currentUser.email, avatar: currentUser.avatar, role: "owner", status: "online" },
        { id: "collab-2", name: "Chloe", email: "chloe@wherenext.com", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", role: "editor", status: "online" }
      ],
      itinerary: generatedItinerary,
      expenses: [
        { id: `exp-q-1-${Date.now()}`, tripId: newTripId, title: "Traveloza Premium Lodging Deposit", amount: Math.round(budgetVal * 0.25), category: "lodging", date: startStr, paidById: "collab-1", splitWithIds: ["collab-1", "collab-2"] }
      ],
      packingList: [
        { id: `pack-q-1-${Date.now()}`, tripId: newTripId, category: "Essentials", name: `Passport & Traveloza custom tickets`, isPacked: true, packedById: "collab-1", isGroupGear: false },
        { id: `pack-q-2-${Date.now()}`, tripId: newTripId, category: "Essentials", name: `High-quality camera for ${destination} highlights`, isPacked: false, isGroupGear: true },
        { id: `pack-q-3-${Date.now()}`, tripId: newTripId, category: "Clothing", name: "Formal wear for fine dining reservations", isPacked: false, isGroupGear: false }
      ],
      flights: [],
      activityLog: [
        {
          id: "log-" + Date.now(),
          tripId: newTripId,
          user: currentUser.name,
          action: `Generated Custom Tour Quote and drafted full itinerary for ${destination}`,
          timestamp: new Date().toISOString()
        }
      ],
      comments: []
    };

    setTrips(prev => [...prev, newTripObj]);
    setSelectedTripId(newTripId);
    setIsGeneratingQuote(false);
    setShowQuoteModal(false);
    setActiveTab("itinerary");
    triggerAlertNotification(`✨ Successfully created your Traveloza quote! A custom ${daysCount}-day itinerary has been structured.`);
    
    // Save to server
    if (!isOffline) {
      try {
        await fetch("/api/trips", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newTripObj)
        });
      } catch (err) {
        console.error("Error saving quote trip to server:", err);
      }
    }
  };

  // Display alert banner helper
  const triggerAlertNotification = (text: string) => {
    setAlertBanner(text);
    // Auto clear alert
    setTimeout(() => {
      setAlertBanner(null);
    }, 5500);
  };

  // Days list navigation array
  const getDaysArray = () => {
    if (!activeTrip) return [1];
    const sDate = new Date(activeTrip.startDate);
    const eDate = new Date(activeTrip.endDate);
    const diff = Math.max(1, Math.round((eDate.getTime() - sDate.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    return Array.from({ length: diff }, (_, i) => i + 1);
  };

  const days = getDaysArray();

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0F2A47] pb-12 flex flex-col font-sans select-none antialiased">
      
      {/* 1. TOP PREMIUM UTILITY INFO BAR */}
      <div className="bg-white border-b border-gray-200 py-2.5 px-4 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs z-50 relative">
        <div className="flex flex-wrap items-center gap-4 text-gray-500">
          <span className="flex items-center gap-1.5 font-sans">
            <Phone className="w-3.5 h-3.5 text-[#00A99D]" />
            <span className="font-bold text-gray-700 font-mono">+1 (800) 555-TOUR</span>
          </span>
          <span className="h-3 w-px bg-gray-200 hidden sm:inline" />
          <span className="flex items-center gap-1.5 font-sans">
            <Mail className="w-3.5 h-3.5 text-[#00A99D]" />
            <span>concierge@traveloza.com</span>
          </span>
        </div>

        {/* Co-planner simulation status and Cloud database sync */}
        <div className="flex flex-wrap items-center gap-4.5">
          {/* Active Profile simulator */}
          <div className="flex items-center gap-2 bg-[#FAF6EF]/70 border border-[#0F2A47]/10 rounded-full pl-1.5 pr-3 py-1 shadow-xs">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-5.5 h-5.5 rounded-full border border-[#0F2A47]/20 object-cover"
              />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#2FB4A3] border-2 border-white" />
            </div>
            <div>
              <span className="font-sans font-bold text-[10px] text-[#0F2A47] block leading-tight">
                Role: <span className="uppercase text-[#00A99D]">{currentUser.role}</span> ({currentUser.name})
              </span>
            </div>
          </div>

          {/* Sync Status Badge */}
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${
              syncStatus === "synced" ? "bg-[#2FB4A3]" : syncStatus === "syncing" ? "bg-blue-500 animate-spin" : "bg-[#FF6B4A] animate-ping"
            }`} />
            <span className="font-mono text-[10px] font-bold text-gray-500">
              {syncStatus === "synced" ? "Database Synced" : syncStatus === "syncing" ? "Syncing..." : "Offline Queued"}
            </span>
          </div>

          {/* Offline Mode toggle switch */}
          <label className="text-[10px] font-sans font-bold uppercase text-gray-400 cursor-pointer flex items-center gap-1.5 select-none hover:text-gray-600">
            <input
              type="checkbox"
              checked={isOffline}
              onChange={handleToggleOffline}
              className="rounded border-gray-300 text-[#00A99D] focus:ring-[#00A99D] w-3.5 h-3.5"
            />
            <span>Offline Simulator</span>
          </label>

          {/* CTA Quote Trigger Button */}
          <button
            onClick={() => {
              setQuoteDest("");
              setQuoteName("");
              setShowQuoteModal(true);
            }}
            className="bg-[#D4AF37] hover:bg-[#00A99D] text-white text-[10px] font-sans font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-md transition-colors shadow-xs"
          >
            Get a Free Quote
          </button>
        </div>
      </div>

      {/* 2. MAIN BRAND & NAVIGATION BAR */}
      <header className="sticky top-0 bg-[#0F2A47] text-white z-40 py-4 px-4 md:px-8 flex justify-between items-center shadow-lg border-b border-[#00A99D]/20">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="bg-[#00A99D] text-white p-2 rounded-xl group-hover:bg-[#FF6B4A] transition-colors duration-300 relative overflow-hidden">
            <Compass className="w-5 h-5 text-white animate-spin-slow group-hover:scale-110 duration-300" />
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </div>
          <div>
            <h1 className="font-sans font-black tracking-[0.2em] text-white text-base md:text-lg leading-none group-hover:text-[#00A99D] transition-colors">
              TRAVELOZA
            </h1>
            <span className="text-[9px] font-mono tracking-widest text-[#00A99D] group-hover:text-[#FF6B4A] uppercase font-bold block mt-0.5 transition-colors">
              WHERE NEXT COLLABORATIVE PORTAL
            </span>
          </div>
        </div>

        {/* Navigation Links matching Travel Agency reference layout */}
        {!isLoggedIn && (
          <nav className="hidden lg:flex items-center gap-6 text-[11px] font-sans font-black uppercase tracking-widest text-gray-200">
            <button onClick={() => { setSearchQuery(""); setActiveFilterChip("All"); triggerAlertNotification("🏠 Home view initialized."); }} className="hover:text-[#00A99D] transition-colors cursor-pointer">Home</button>
            <button onClick={() => triggerAlertNotification("ℹ️ Traveloza is a premium collaborative travel platform built for effortless planning.")} className="hover:text-[#00A99D] transition-colors cursor-pointer">About Us</button>
            <button onClick={() => { setActiveFilterChip("Beach"); triggerAlertNotification("📸 Showcasing beach gallery items."); }} className="hover:text-[#00A99D] transition-colors cursor-pointer">Gallery</button>
            
            {/* Pages dropdown */}
            <div className="relative group py-1">
              <button className="hover:text-[#00A99D] transition-colors flex items-center gap-1 cursor-pointer">
                Services <ChevronDown className="w-3.5 h-3.5 text-[#00A99D]" />
              </button>
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-44 bg-white border-2 border-[#0F2A47] rounded-xl shadow-xl py-2 text-[#0F2A47] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                <button onClick={() => { setBookingTab("flights"); triggerAlertNotification("✈️ Flying route simulator initialized!"); }} className="w-full text-left px-4 py-2 hover:bg-[#FAF6EF] hover:text-[#00A99D] text-[10px] font-black uppercase tracking-wider transition-colors">✈️ Flights</button>
                <button onClick={() => { setBookingTab("hotels"); triggerAlertNotification("🏨 Hotel locator activated!"); }} className="w-full text-left px-4 py-2 hover:bg-[#FAF6EF] hover:text-[#00A99D] text-[10px] font-black uppercase tracking-wider transition-colors">🏨 Hotels</button>
                <button onClick={() => { setBookingTab("cars"); triggerAlertNotification("🚗 Rent a Car partner engine active!"); }} className="w-full text-left px-4 py-2 hover:bg-[#FAF6EF] hover:text-[#00A99D] text-[10px] font-black uppercase tracking-wider transition-colors">🚗 Rent a Car</button>
                <button onClick={() => { setBookingTab("cruises"); triggerAlertNotification("🚢 Luxury Cruises index ready!"); }} className="w-full text-left px-4 py-2 hover:bg-[#FAF6EF] hover:text-[#00A99D] text-[10px] font-black uppercase tracking-wider transition-colors">🚢 Cruises</button>
              </div>
            </div>

            <button onClick={() => {
              const el = document.getElementById("explore-section");
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }} className="hover:text-[#00A99D] transition-colors cursor-pointer">Tours</button>
            
            <button onClick={() => setIsChatOpen(true)} className="hover:text-[#00A99D] transition-colors cursor-pointer">Blog</button>
            <button onClick={() => triggerAlertNotification("📞 Concierge direct line is active: +1 (800) 555-TOUR")} className="hover:text-[#00A99D] transition-colors cursor-pointer">Contacts</button>
          </nav>
        )}

        {/* Dropdown switch active trip & Create tour button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-xl px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#00A99D]" />
            <select
              value={selectedTripId}
              onChange={(e) => {
                setSelectedTripId(e.target.value);
                setActiveDay(1); // Reset active day
              }}
              className="bg-transparent text-xs font-bold font-sans text-white outline-none border-none cursor-pointer pr-1"
            >
              {trips.map(t => (
                <option key={t.id} value={t.id} className="text-[#0F2A47] font-bold">{t.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-[#00A99D] hover:bg-[#FF6B4A] text-white p-2 rounded-xl transition-colors border border-transparent shadow-xs cursor-pointer"
            title="Create Custom Manual Tour"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="bg-white/10 hover:bg-white/20 text-white p-2.5 rounded-xl transition-colors border border-white/10 shadow-xs flex items-center justify-center cursor-pointer"
            title="Active Tour Settings & Specifications"
          >
            <Settings className="w-4 h-4 text-white" />
          </button>

          {isLoggedIn && (
            <button
              onClick={handleLogOut}
              className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-400 p-2.5 rounded-xl transition-colors border border-red-500/20 shadow-xs flex items-center justify-center cursor-pointer"
              title="Sign Out of Active Account"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* 3. Floating Live Notification Alert Toast */}
      {alertBanner && (
        <div className="mx-4 md:mx-8 mt-4 bg-[#0F2A47] text-[#FAF6EF] border-2 border-[#00A99D]/50 px-4 py-3 rounded-2xl shadow-xl flex items-center justify-between gap-3 font-sans text-xs animate-slide-in relative overflow-hidden z-50">
          <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-[#D4AF37]" />
          <div className="flex items-center gap-2 pl-1">
            <Bell className="w-4.5 h-4.5 text-[#D4AF37] animate-bounce" />
            <span className="font-semibold">{alertBanner}</span>
          </div>
          <button
            onClick={() => setAlertBanner(null)}
            className="text-gray-400 hover:text-white font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Container */}
      {!isLoggedIn ? (
        <div className="relative w-full flex-1 overflow-hidden min-h-[calc(100vh-140px)] bg-[#F4F6F9] flex flex-col">
          
          {/* 1. HERO SECTION WITH IMAGE & MONUMENT COLLAGE */}
          <div className="relative w-full h-[480px] md:h-[580px] overflow-hidden border-b-4 border-[#0F2A47]">
            {/* Background image we generated */}
            <img 
              src="/src/assets/images/travel_agency_hero_banner_1784362398667.jpg" 
              alt="World Monuments Travel Collage" 
              className="absolute inset-0 w-full h-full object-cover select-none scale-105"
            />
            
            {/* Beautiful visual gradients to frame the hero banner */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/35" />
            <div className="absolute inset-0 bg-[#00A99D]/15 mix-blend-multiply" />

            {/* Flying Planes & Moving Clouds on top of hero background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
              <div className="absolute top-[12%] text-white/30 animate-cloud-slow-1">
                <Cloud className="w-28 h-28 stroke-1 fill-white/5" />
              </div>
              <div className="absolute top-[35%] text-white/20 animate-cloud-slow-2">
                <Cloud className="w-40 h-40 stroke-1 fill-white/5" />
              </div>
              <div className="absolute text-[#00A99D]/40 animate-plane-fly">
                <Plane className="w-24 h-24 stroke-1 transform rotate-[25deg]" />
              </div>
            </div>

            {/* Welcome Heading & Copy overlay */}
            <div className="absolute inset-x-0 top-8 md:top-14 lg:top-18 z-10 max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-start space-y-4">
              <div className="bg-[#00A99D] text-white px-5 py-2.5 rounded-xl border-2 border-[#0F2A47] shadow-[3px_3px_0px_0px_#0F2A47] animate-float-slow transform -rotate-1">
                <h2 className="font-sans font-black text-lg md:text-2xl lg:text-3xl tracking-wider uppercase leading-none">
                  Welcome To Our Travel Agency
                </h2>
              </div>
              
              <div className="max-w-xl bg-[#0F2A47]/85 backdrop-blur-md border-2 border-[#00A99D] p-4.5 rounded-2xl shadow-xl">
                <p className="text-white text-xs md:text-sm font-bold leading-relaxed">
                  Discover a new era of collaborative sightseeing. Register an explorer gate pass to plan custom itineraries, align real-time budget balances, check destination weather checklists, and chat with travel-minded buddies!
                </p>
                <div className="mt-2.5 flex gap-2">
                  <span className="text-[10px] bg-[#00A99D] text-white px-2 py-0.5 rounded-md font-bold uppercase font-mono">🌟 5-Star Guided</span>
                  <span className="text-[10px] bg-[#D4AF37] text-[#0F2A47] px-2 py-0.5 rounded-md font-bold uppercase font-mono">⚡ Instant Synced</span>
                </div>
              </div>
            </div>

            {/* 2. THE PREMIUM SEARCH BOOKING WIDGET STRIP */}
            <div className="absolute inset-x-0 bottom-6 z-20 max-w-5xl mx-auto px-4">
              <div className="bg-[#FAF6EF] border-4 border-[#0F2A47] rounded-3xl shadow-[5px_5px_0px_0px_#0F2A47] overflow-hidden">
                {/* Search widget tabs */}
                <div className="flex border-b-4 border-[#0F2A47] bg-[#0F2A47]">
                  <button 
                    onClick={() => { setBookingTab("flights"); triggerAlertNotification("✈️ Flights booking filter activated!"); }}
                    className={`flex-1 py-2.5 px-2 text-[10px] md:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      bookingTab === "flights" 
                        ? "bg-[#FAF6EF] text-[#0F2A47] border-t-4 border-[#00A99D]" 
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Plane className="w-4 h-4 text-[#00A99D]" /> Flights
                  </button>
                  <button 
                    onClick={() => { setBookingTab("hotels"); triggerAlertNotification("🏨 Premium hotels index loaded!"); }}
                    className={`flex-1 py-2.5 px-2 text-[10px] md:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      bookingTab === "hotels" 
                        ? "bg-[#FAF6EF] text-[#0F2A47] border-t-4 border-[#00A99D]" 
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Globe className="w-4 h-4 text-[#FF6B4A]" /> Hotels
                  </button>
                  <button 
                    onClick={() => { setBookingTab("cars"); triggerAlertNotification("🚗 Rental cars availability checked!"); }}
                    className={`flex-1 py-2.5 px-2 text-[10px] md:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      bookingTab === "cars" 
                        ? "bg-[#FAF6EF] text-[#0F2A47] border-t-4 border-[#00A99D]" 
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Car className="w-4 h-4 text-[#D4AF37]" /> Rent a Car
                  </button>
                  <button 
                    onClick={() => { setBookingTab("cruises"); triggerAlertNotification("🚢 Luxury Cruises list available!"); }}
                    className={`flex-1 py-2.5 px-2 text-[10px] md:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      bookingTab === "cruises" 
                        ? "bg-[#FAF6EF] text-[#0F2A47] border-t-4 border-[#00A99D]" 
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Ship className="w-4 h-4 text-[#00A99D]" /> Cruises
                  </button>
                </div>

                {/* Booking Widget Form Fields */}
                <div className="p-3 md:p-4 grid grid-cols-2 md:grid-cols-6 gap-3 bg-white text-xs">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black uppercase text-gray-400 block tracking-wider">Flying from</label>
                    <input 
                      type="text" 
                      value={bookingFrom}
                      onChange={(e) => setBookingFrom(e.target.value)}
                      placeholder="City or Airport" 
                      className="w-full border-2 border-gray-200 rounded-lg py-1 px-2 font-bold outline-none focus:border-[#00A99D] text-gray-700 bg-gray-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black uppercase text-gray-400 block tracking-wider">To Destination</label>
                    <select 
                      value={bookingTo}
                      onChange={(e) => {
                        setBookingTo(e.target.value);
                        setSearchQuery(e.target.value.split(",")[0]);
                      }}
                      className="w-full border-2 border-gray-200 rounded-lg py-1 px-2 font-bold outline-none focus:border-[#00A99D] text-gray-700 bg-gray-50"
                    >
                      <option value="Kyoto, Japan">Kyoto, Japan</option>
                      <option value="Bali, Indonesia">Bali, Indonesia</option>
                      <option value="Swiss Alps">Swiss Alps</option>
                      <option value="Reykjavík, Iceland">Reykjavík, Iceland</option>
                      <option value="Marrakesh, Morocco">Marrakesh, Morocco</option>
                      <option value="New York, USA">New York, USA</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black uppercase text-gray-400 block tracking-wider">Departing</label>
                    <input 
                      type="date" 
                      value={bookingDepart}
                      onChange={(e) => setBookingDepart(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-lg py-1 px-2 font-semibold outline-none focus:border-[#00A99D] text-gray-600 bg-gray-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black uppercase text-gray-400 block tracking-wider">Returning</label>
                    <input 
                      type="date" 
                      value={bookingReturn}
                      onChange={(e) => setBookingReturn(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-lg py-1 px-2 font-semibold outline-none focus:border-[#00A99D] text-gray-600 bg-gray-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black uppercase text-gray-400 block tracking-wider">Adult (12+)</label>
                    <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                      <button 
                        onClick={() => setBookingAdults(Math.max(1, bookingAdults - 1))}
                        className="px-2 py-0.5 hover:bg-gray-200 font-bold text-gray-600"
                      >-</button>
                      <span className="flex-1 text-center font-bold text-[#0F2A47]">{bookingAdults}</span>
                      <button 
                        onClick={() => setBookingAdults(bookingAdults + 1)}
                        className="px-2 py-0.5 hover:bg-gray-200 font-bold text-gray-600"
                      >+</button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black uppercase text-gray-400 block tracking-wider">Child (0-11)</label>
                    <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                      <button 
                        onClick={() => setBookingChildren(Math.max(0, bookingChildren - 1))}
                        className="px-2 py-0.5 hover:bg-gray-200 font-bold text-gray-600"
                      >-</button>
                      <span className="flex-1 text-center font-bold text-[#0F2A47]">{bookingChildren}</span>
                      <button 
                        onClick={() => setBookingChildren(bookingChildren + 1)}
                        className="px-2 py-0.5 hover:bg-gray-200 font-bold text-gray-600"
                      >+</button>
                    </div>
                  </div>
                </div>

                {/* Search trigger button */}
                <div className="bg-gray-50 px-4 py-2 border-t border-gray-100 flex justify-between items-center text-xs">
                  <span className="text-[9px] text-[#00A99D] font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                    <Check className="w-3 h-3" /> Booking system integration synced
                  </span>
                  <button 
                    onClick={() => {
                      const queryWord = bookingTo.split(",")[0];
                      setSearchQuery(queryWord);
                      triggerAlertNotification(`🔎 Showing filtered curated spots for: "${queryWord}"! Scroll down to view.`);
                      const el = document.getElementById("explore-section");
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-[#00A99D] hover:bg-[#FF6B4A] text-white font-sans font-black uppercase tracking-widest text-[9px] px-5 py-2 rounded-xl transition-all duration-300 shadow-md cursor-pointer hover:scale-[1.03] active:scale-95"
                  >
                    SEARCH TOUR SPOTS
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. COLUMNS WRAPPER SECTION (Sign In + Destination List) */}
          <div id="explore-section" className="relative z-10 w-full flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
            
            {/* Left Column (lg:col-span-5): Boarding Pass Auth */}
            <div className="lg:col-span-5 flex flex-col justify-start animate-float-slow">
            <div className="bg-[#FAF6EF] border-4 border-[#0F2A47] rounded-[2.5rem] shadow-[8px_8px_0px_0px_#00A99D] overflow-hidden relative">
              {/* Airplane strip ticket header */}
              <div className="bg-[#0F2A47] text-white py-4 px-6 flex justify-between items-center border-b-4 border-[#0F2A47]">
                <div className="flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-[#D4AF37]" />
                  <span className="font-sans font-black tracking-widest text-[11px] uppercase">BOARDING PASS GATE 24A</span>
                </div>
                <div className="text-[10px] font-mono text-gray-400">CLASS: DISCOVERY</div>
              </div>

              {/* Sunset Accent strip */}
              <div className="h-1.5 bg-gradient-to-r from-[#00A99D] via-[#D4AF37] to-[#FF6B4A]" />

              <div className="p-6 md:p-8 space-y-6">
                {/* Brand description inside login */}
                <div>
                  <h2 className="font-serif font-black text-2xl text-[#0F2A47] leading-tight">Prepare Your Boarding Vibe</h2>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Create a customized travel profile to sync custom budgets, packing lists, map coordinate routes, and invite co-explorers.
                  </p>
                </div>

                {/* Tab buttons */}
                <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-2xl border border-gray-200">
                  <button
                    onClick={() => setAuthTab("signin")}
                    className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      authTab === "signin"
                        ? "bg-[#0F2A47] text-white shadow-sm"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <User className="w-4 h-4" /> Sign In
                  </button>
                  <button
                    onClick={() => setAuthTab("signup")}
                    className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      authTab === "signup"
                        ? "bg-[#0F2A47] text-white shadow-sm"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <Sparkle className="w-4 h-4" /> Create Account
                  </button>
                </div>

                {/* Forms */}
                {authTab === "signin" ? (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div className="space-y-1.5 animate-float-mid">
                      <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Travel Email</label>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="e.g. amit@wherenext.com"
                        className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2.5 bg-white font-semibold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Security Password</label>
                      <div className="relative">
                        <input
                          type="password"
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full text-xs border-2 border-[#0F2A47] rounded-xl pl-3 pr-10 py-2.5 bg-white font-semibold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                        />
                        <Lock className="w-4 h-4 text-gray-400 absolute right-3.5 top-3" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#00A99D] hover:bg-[#0b1c3f] text-white py-3 rounded-xl font-bold text-xs shadow-md hover:shadow-[0_4px_16px_rgba(0,169,157,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95 duration-200"
                    >
                      <Plane className="w-4.5 h-4.5 animate-bounce" /> Board Now
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSignUp} className="space-y-4 animate-float-mid">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Full Explorer Name</label>
                      <input
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="e.g. Amit Kumar"
                        className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2.5 bg-white font-semibold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Travel Email</label>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="e.g. amit.kumar@wherenext.com"
                        className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2.5 bg-white font-semibold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Password</label>
                        <input
                          type="password"
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2.5 bg-white font-semibold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Confirm</label>
                        <input
                          type="password"
                          required
                          value={authConfirmPassword}
                          onChange={(e) => setAuthConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2.5 bg-white font-semibold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block tracking-wider">Travel Vibe / Persona style</label>
                      <div className="grid grid-cols-4 gap-2">
                        {(["Backpacker", "Luxury", "Nature", "Food"] as const).map((vibe) => (
                          <button
                            key={vibe}
                            type="button"
                            onClick={() => setAuthVibe(vibe)}
                            className={`py-2 rounded-xl text-[10px] font-bold border-2 transition-all cursor-pointer hover:scale-105 active:scale-95 duration-200 ${
                              authVibe === vibe
                                ? "bg-[#00A99D] text-white border-[#00A99D] shadow-[0_4px_12px_rgba(0,169,157,0.3)]"
                                : "bg-white text-gray-600 border-[#0F2A47]/10 hover:border-gray-300"
                            }`}
                          >
                            {vibe === "Backpacker" ? "🎒 Backpack" : vibe === "Luxury" ? "💎 Luxe" : vibe === "Nature" ? "🌳 Nature" : "🍜 Foodie"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#FF6B4A] hover:bg-[#0b1c3f] text-white py-3 rounded-xl font-bold text-xs shadow-md hover:shadow-[0_4px_16px_rgba(255,107,74,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-95 duration-200"
                    >
                      <Sparkles className="w-4.5 h-4.5" /> Initialize Account
                    </button>
                  </form>
                )}

                {/* Perforation line */}
                <div className="relative py-1">
                  <div className="border-t-2 border-dashed border-gray-300 w-full" />
                  <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#F4F6F9]" />
                  <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#F4F6F9]" />
                </div>

                {/* Quick select demo profiles */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono tracking-wider text-gray-400 font-bold uppercase block text-center">
                    QUICK DEMO ACCESSIBILITY BYPASS
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const activeUser: Collaborator = {
                          id: "collab-1",
                          name: "Amit (You)",
                          email: "amit@wherenext.com",
                          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
                          role: "owner",
                          status: "online"
                        };
                        setCurrentUser(activeUser);
                        setIsLoggedIn(true);
                        localStorage.setItem("wherenext_is_logged_in", "true");
                        localStorage.setItem("wherenext_current_user", JSON.stringify(activeUser));
                        triggerAlertNotification("👋 Welcome back, Amit! Guest pass loaded successfully.");
                      }}
                      className="w-full bg-white hover:bg-[#FAF6EF] text-[#0F2A47] text-xs font-bold border-2 border-[#0F2A47] p-2.5 rounded-xl flex items-center justify-between transition-all hover:scale-[1.01] hover:shadow-[3px_3px_0px_0px_#0F2A47] active:scale-95 duration-200 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                          alt="Amit"
                          className="w-6 h-6 rounded-full border border-gray-200"
                        />
                        <div className="text-left">
                          <span className="block leading-none font-bold">Amit (Amit (You))</span>
                          <span className="text-[9px] text-gray-400 font-mono">amit@wherenext.com (owner)</span>
                        </div>
                      </div>
                      <span className="bg-[#FAF6EF] px-2 py-0.5 rounded-md text-[9px] text-[#00A99D] font-black uppercase">Demo Profile</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Barcode strip design */}
              <div className="bg-white border-t border-gray-200 p-4.5 flex flex-col justify-center items-center text-center gap-1 font-mono">
                <div className="w-full h-8 bg-black flex justify-between overflow-hidden opacity-85 select-none tracking-tight leading-none text-black">
                  {"||||| ||| |||| || ||| ||||| | ||||| ||| |||| || ||| ||||| ||||| ||| |||| || ||| ||||| ||||| ||| |||| || ||| |||||".split("").map((bar, i) => (
                    <span key={i} className={`w-0.5 h-full ${bar === " " ? "bg-white" : "bg-black"}`} />
                  ))}
                </div>
                <span className="text-[8px] text-gray-400 font-bold uppercase tracking-[0.2em]">WHERE NEXT SECURE TOKEN GATEWAY v2.4</span>
              </div>
            </div>
          </div>

          {/* Right Column (lg:col-span-7): Destination Search Board */}
          <div className="lg:col-span-7 space-y-6 flex flex-col animate-float-mid">
            
            {/* Search Header and filters */}
            <div className="space-y-4">
              <div className="bg-[#FAF6EF] border-2 border-[#0F2A47] rounded-3xl p-5 shadow-[4px_4px_0px_0px_#0F2A47] space-y-3.5">
                <h3 className="font-serif font-black text-lg text-[#0F2A47]">Explore Global Locations</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Search through premium destinations curated with precise travel indices, local stay options, budget guidelines, and Unsplash photographs. Type location details or select vibe categories below.
                </p>

                {/* Input with icon */}
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search locations (e.g. Kyoto, Bali, Alps, New York...)"
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl pl-10 pr-4 py-2.5 bg-white font-bold outline-none focus:border-[#00A99D] focus:scale-[1.01] focus:ring-4 focus:ring-[#00A99D]/10 transition-all duration-200"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                </div>

                {/* Tag Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Beach", "Mountain", "City", "Culture", "Adventure"] as const).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setActiveFilterChip(tag)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer hover:scale-105 active:scale-95 duration-200 ${
                        activeFilterChip === tag
                          ? "bg-[#0F2A47] text-white border-[#0F2A47] shadow-[0_3px_10px_rgba(15,42,71,0.25)]"
                          : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      {tag === "All" ? "🌍 All Spots" : tag === "Beach" ? "🏖️ Beach" : tag === "Mountain" ? "⛰️ Mountain" : tag === "City" ? "🌆 City" : tag === "Culture" ? "🏰 Culture" : "🧗 Adventure"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Grid of location profiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5 overflow-y-auto max-h-[520px] pr-2">
              {EXPLORE_DESTINATIONS.filter((item) => {
                const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                     item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                     item.tagline.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesChip = activeFilterChip === "All" || item.category === activeFilterChip;
                return matchesQuery && matchesChip;
              }).map((item) => (
                <div
                  key={item.id}
                  className="bg-white border-2 border-[#0F2A47] rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#00A99D] transition-all duration-300 flex flex-col group cursor-pointer"
                >
                  <div className="h-40 relative bg-gray-100 border-b-2 border-[#0F2A47] cinematic-pic-container">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover cinematic-pic"
                    />
                    <div className="absolute top-2.5 right-2.5 bg-[#0F2A47]/80 backdrop-blur-xs text-white text-[9px] font-mono font-bold px-2 py-1 rounded-md z-10">
                      {item.category.toUpperCase()}
                    </div>
                    <div className="absolute bottom-2 left-2 bg-[#FAF6EF] text-[#0F2A47] border border-[#0F2A47] text-[10px] font-black px-2 py-0.5 rounded-lg flex items-center gap-1 z-10">
                      <span>⭐ {item.rating}</span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <h4 className="font-sans font-black text-xs text-[#0F2A47] uppercase leading-none">{item.name}</h4>
                      <span className="text-[10px] text-gray-400 font-medium italic block">{item.tagline}</span>
                      <p className="text-[11px] text-gray-500 leading-relaxed font-sans line-clamp-3 pt-1">
                        {item.description}
                      </p>
                    </div>

                    <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[10px] text-gray-500">
                        <span className="font-bold text-[#00A99D]">Index:</span>
                        <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded-md font-bold">{item.cost}</span>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSelectedExploreItem(item)}
                          className="bg-gray-100 hover:bg-gray-200 text-[#0F2A47] text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Details Briefing
                        </button>
                        <button
                          onClick={() => {
                            setAuthTab("signup");
                            setNewTripDest(item.name);
                            setNewTripName(`Adventure in ${item.name.split(',')[0]}`);
                            triggerAlertNotification(`📍 Pre-selected ${item.name}! Complete the 'Create Account' form to set up this trip.`);
                            // Scroll up
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="bg-[#00A99D] hover:bg-[#FF6B4A] text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Quick Setup
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {EXPLORE_DESTINATIONS.filter((item) => {
                const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                     item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                     item.tagline.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesChip = activeFilterChip === "All" || item.category === activeFilterChip;
                return matchesQuery && matchesChip;
              }).length === 0 && (
                <div className="col-span-2 py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                  <Compass className="w-8 h-8 text-gray-300 mx-auto animate-spin-slow mb-2" />
                  <span className="text-xs text-gray-400 block font-sans">No destinations found matching your active filter.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      ) : activeTrip ? (
        <div className="w-full flex-1 flex flex-col gap-8">
          
          {/* 4. IMMERSIVE HERO STAGE COVER BANNER */}
          <div className="relative w-full overflow-hidden bg-[#0F2A47]">
            {/* Background Image with elegant gradient fade */}
            <div className="absolute inset-0 z-0">
              <img 
                src={activeTrip.coverImage} 
                alt={activeTrip.destination} 
                className="w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A47] via-[#0F2A47]/85 to-[#0F2A47]/30" />
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 pt-16 pb-20 relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
              <div className="space-y-4 max-w-2xl">
                <div className="inline-flex items-center gap-2 bg-[#00A99D]/20 border border-[#00A99D]/30 px-3.5 py-1.5 rounded-full backdrop-blur-xs">
                  <span className="w-2 h-2 rounded-full bg-[#00A99D] animate-ping" />
                  <span className="text-[10px] font-mono font-black tracking-[0.2em] uppercase text-[#00A99D]">
                    BUILD YOUR NEXT HOLIDAY TRIP WITH US
                  </span>
                </div>

                <h2 className="font-serif font-black text-4xl md:text-6xl text-white tracking-tight leading-tight">
                  {activeTrip.name}
                </h2>

                <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm text-gray-300 font-sans">
                  <span className="flex items-center gap-1 text-[#00A99D] font-bold">
                    <MapPin className="w-4 h-4 shrink-0" /> {activeTrip.destination}
                  </span>
                  <span className="text-gray-500">•</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-gray-400 shrink-0" /> 
                    {new Date(activeTrip.startDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(activeTrip.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <p className="text-xs text-gray-400 font-sans leading-relaxed max-w-lg">
                  Empowered by multi-user real-time planning states, fully integrated split expenses, packing lists, boarding status tracker, and intelligent custom generative AI recommendations.
                </p>

                {/* Hero Button Interactions */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => {
                      setActiveTab("itinerary");
                      const plannerEl = document.getElementById("planner-workspace");
                      if (plannerEl) plannerEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-[#00A99D] hover:bg-[#FF6B4A] text-white text-xs font-black tracking-widest uppercase px-6 py-3 rounded-xl transition-all shadow-md cursor-pointer"
                  >
                    Modify Itinerary
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("ai");
                      const plannerEl = document.getElementById("planner-workspace");
                      if (plannerEl) plannerEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-white/10 border border-white/20 hover:bg-white/25 text-white text-xs font-black tracking-widest uppercase px-6 py-3 rounded-xl transition-all cursor-pointer"
                  >
                    Consult AI Advisors
                  </button>
                </div>
              </div>

              {/* Hero Right side: Live Tour Stats Widget */}
              <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-6 w-full md:w-80 shadow-xl space-y-4 text-white">
                <span className="text-[10px] font-mono tracking-wider uppercase text-gray-400 block font-bold border-b border-white/5 pb-2">
                  Tour Configuration
                </span>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase block font-bold">Total Budget</span>
                    <span className="font-mono text-lg font-black text-[#00A99D]">${activeTrip.budget.total.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase block font-bold">Planned Stops</span>
                    <span className="font-sans text-lg font-black text-white">{activeTrip.itinerary.length} Stops</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase block font-bold">Co-planners</span>
                    <span className="font-sans text-lg font-black text-white">{activeTrip.collaborators.length} Online</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase block font-bold">Trip Status</span>
                    <span className="font-sans text-xs font-bold text-[#D4AF37] uppercase bg-[#D4AF37]/10 px-2 py-0.5 rounded-md inline-block mt-0.5">
                      {activeTrip.status}
                    </span>
                  </div>
                </div>

                {/* Profile co-planners listing */}
                <div className="border-t border-white/5 pt-3.5">
                  <span className="text-[9px] text-gray-400 uppercase block font-bold mb-2">Connected Planners</span>
                  <div className="flex items-center gap-1.5">
                    {activeTrip.collaborators.map((collab) => (
                      <div key={collab.id} className="relative group" title={`${collab.name} (${collab.role})`}>
                        <img 
                          src={collab.avatar} 
                          alt={collab.name} 
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full border border-white/10 object-cover"
                        />
                        <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#0F2A47] ${
                          collab.status === "online" ? "bg-[#2FB4A3]" : "bg-gray-500"
                        }`} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. TRIO OF FEATURED TOUR SELECTOR CARDS */}
          <div className="max-w-7xl mx-auto px-4 md:px-8 w-full -mt-14 relative z-20 space-y-4">
            <div className="flex justify-between items-end">
              <h3 className="font-serif font-bold text-xl text-[#0F2A47]">
                Featured Active Blueprints & Options
              </h3>
              <span className="text-xs font-mono text-gray-400 font-bold uppercase">
                Click Card To Instantly Switch Trip
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Iceland */}
              <div 
                onClick={() => {
                  const icelandTrip = trips.find(t => t.id === "trip-iceland");
                  if (icelandTrip) {
                    setSelectedTripId("trip-iceland");
                    setActiveDay(1);
                    triggerAlertNotification("🏞️ Switched to Epic Iceland Road Trip. High-adventure glacier itinerary loaded!");
                  }
                }}
                className={`group bg-white rounded-3xl border-2 cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1.5 ${
                  selectedTripId === "trip-iceland" 
                    ? "border-[#00A99D] shadow-[6px_6px_0px_0px_#00A99D]" 
                    : "border-transparent shadow-[4px_4px_16px_0px_rgba(15,42,71,0.06)] hover:border-[#0F2A47]/40 hover:shadow-[6px_6px_0px_0px_rgba(15,42,71,0.15)]"
                }`}
              >
                <div className="h-44 overflow-hidden relative">
                  <img 
                    src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600" 
                    alt="Iceland" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 bg-[#0F2A47] text-white font-mono text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md">
                    ADVENTURE
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs text-[#0F2A47] font-sans text-xs font-bold px-2 py-0.5 rounded-md border border-[#0F2A47]/10">
                    6 Days
                  </div>
                </div>
                <div className="p-4 bg-white">
                  <div className="flex items-center gap-1 text-[#00A99D] text-[10px] font-mono uppercase tracking-wider font-bold mb-1">
                    <Star className="w-3 h-3 fill-current" /> BEST SELLER
                  </div>
                  <h4 className="font-serif font-bold text-lg text-[#0F2A47] group-hover:text-[#00A99D] transition-colors leading-tight mb-1">
                    Epic Iceland Road Trip
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                    Soak in geothermal spas, hike tectonic rifts, and chase waterfalls on the south coast.
                  </p>
                  <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                    <span className="text-xs font-mono font-bold text-gray-400">BUDGET $6,500</span>
                    <span className="text-xs font-sans font-bold text-[#00A99D] flex items-center gap-1 group-hover:underline">
                      Explore Tour <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Lisbon */}
              <div 
                onClick={() => {
                  const lisbonTrip = trips.find(t => t.id === "trip-lisbon");
                  if (lisbonTrip) {
                    setSelectedTripId("trip-lisbon");
                    setActiveDay(1);
                    triggerAlertNotification("☀️ Switched to Lisbon Culture & Sunny Beaches. Coastal food trail & Sintra palaces loaded!");
                  }
                }}
                className={`group bg-white rounded-3xl border-2 cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1.5 ${
                  selectedTripId === "trip-lisbon" 
                    ? "border-[#00A99D] shadow-[6px_6px_0px_0px_#00A99D]" 
                    : "border-transparent shadow-[4px_4px_16px_0px_rgba(15,42,71,0.06)] hover:border-[#0F2A47]/40 hover:shadow-[6px_6px_0px_0px_rgba(15,42,71,0.15)]"
                }`}
              >
                <div className="h-44 overflow-hidden relative">
                  <img 
                    src="https://images.unsplash.com/photo-1509840144524-a297052f015a?w=600" 
                    alt="Lisbon" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 bg-[#00A99D] text-white font-mono text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md">
                    CULTURE
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs text-[#0F2A47] font-sans text-xs font-bold px-2 py-0.5 rounded-md border border-[#0F2A47]/10">
                    3 Days
                  </div>
                </div>
                <div className="p-4 bg-white">
                  <div className="flex items-center gap-1 text-[#D4AF37] text-[10px] font-mono uppercase tracking-wider font-bold mb-1">
                    <Star className="w-3 h-3 fill-current" /> POPULAR Choice
                  </div>
                  <h4 className="font-serif font-bold text-lg text-[#0F2A47] group-hover:text-[#00A99D] transition-colors leading-tight mb-1">
                    Lisbon Culture & Beaches
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                    Stroll through historic Alfama, taste authentic pastel de nata, and visit stunning fairytale palaces.
                  </p>
                  <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                    <span className="text-xs font-mono font-bold text-gray-400">BUDGET $3,400</span>
                    <span className="text-xs font-sans font-bold text-[#00A99D] flex items-center gap-1 group-hover:underline">
                      Explore Tour <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: Interactive Kyoto/AI Proposal */}
              <div 
                onClick={() => {
                  setQuoteDest("Kyoto, Japan");
                  setQuoteName("Kyoto Cherry Blossom Crawl");
                  setQuoteDays("6");
                  setQuoteBudget("5200");
                  setShowQuoteModal(true);
                }}
                className="group bg-[#0B1C3F] rounded-3xl border-2 border-white/10 cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1.5 shadow-[4px_4px_16px_0px_rgba(15,42,71,0.06)] hover:border-[#00A99D] hover:shadow-[6px_6px_0px_0px_#00A99D]"
              >
                <div className="h-44 overflow-hidden relative">
                  <img 
                    src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600" 
                    alt="Kyoto" 
                    className="w-full h-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 bg-[#FF6B4A] text-white font-mono text-[9px] font-black tracking-wider uppercase px-2.5 py-1 rounded-md">
                    TRENDING
                  </div>
                  <div className="absolute bottom-3 right-3 bg-[#0F2A47]/95 backdrop-blur-xs text-white font-sans text-xs font-bold px-2 py-0.5 rounded-md border border-white/10">
                    Custom Days
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1 text-[#FF6B4A] text-[10px] font-mono uppercase tracking-wider font-bold mb-1">
                    <Sparkle className="w-3 h-3 fill-current animate-pulse" /> AI CONCIERGE SPEC
                  </div>
                  <h4 className="font-serif font-bold text-lg text-white group-hover:text-[#00A99D] transition-colors leading-tight mb-1">
                    Kyoto Cherry Blossom Crawl
                  </h4>
                  <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed mb-3">
                    Unlock historic bamboo groves, ancient shrines, and pristine zen gardens with customized AI drafting.
                  </p>
                  <div className="flex justify-between items-center border-t border-white/10 pt-3">
                    <span className="text-xs font-mono font-bold text-gray-400">TAILORED SPECS</span>
                    <span className="text-xs font-sans font-bold text-[#FF6B4A] flex items-center gap-1 group-hover:underline">
                      Configure Quote <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 6. PRIMARY WORKSPACE & INTERACTIVE PLANNERS */}
          <main id="planner-workspace" className="max-w-7xl mx-auto px-4 md:px-8 mt-4 grid grid-cols-1 gap-6 w-full relative z-10 scroll-mt-24">
            
            {/* Custom Luxury Navigation Tab List Header Row */}
            <div className="bg-[#0F2A47] border-2 border-[#00A99D]/40 rounded-2xl p-1.5 flex overflow-x-auto gap-1.5 scrollbar-none shadow-md">
              <button
                onClick={() => setActiveTab("itinerary")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "itinerary"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" /> Day Itinerary
              </button>
              <button
                onClick={() => setActiveTab("map")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "map"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Map className="w-4 h-4 shrink-0" /> Route Map
              </button>
              <button
                onClick={() => setActiveTab("budget")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "budget"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <DollarSign className="w-4 h-4 shrink-0" /> Budget splits
              </button>
              <button
                onClick={() => setActiveTab("ai")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "ai"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0 animate-pulse" /> AI Advisors
              </button>
              <button
                onClick={() => setActiveTab("flights")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "flights"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Plane className="w-4 h-4 shrink-0" /> Tickets
              </button>
              <button
                onClick={() => setActiveTab("packing")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "packing"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <CheckSquare className="w-4 h-4 shrink-0" /> Packing
              </button>
              <button
                onClick={() => setActiveTab("collab")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "collab"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Users className="w-4 h-4 shrink-0" /> Live Collab
              </button>
              <button
                onClick={() => setActiveTab("social")}
                className={`px-5 py-3 font-sans font-black text-[10px] uppercase tracking-wider rounded-xl transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  activeTab === "social"
                    ? "bg-[#00A99D] text-white shadow-sm"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Globe className="w-4 h-4 shrink-0" /> Blueprints
              </button>
            </div>

          {/* 4. Tab Stage Render Window */}
          <div className="w-full">
            
            {activeTab === "itinerary" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Side: Day lists timeline selector */}
                <div className="lg:col-span-1 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 h-[520px] shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col justify-between">
                  <div>
                    <h3 className="font-sans font-black text-lg text-[#0F2A47] uppercase mb-4">
                      Trip Calendar Days
                    </h3>
                    
                    <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                      {days.map((day) => {
                        const count = activeTrip.itinerary.filter(it => it.dayNumber === day).length;
                        return (
                          <div
                            key={day}
                            onClick={() => {
                              setActiveDay(day);
                              setSelectedItemId(null); // Reset selection
                            }}
                            className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex justify-between items-center ${
                              activeDay === day
                                ? "border-[#0F2A47] bg-[#FAF6EF] shadow-sm"
                                : "border-gray-200 hover:border-[#0F2A47]"
                            }`}
                          >
                            <div>
                              <span className="font-sans font-black text-sm text-[#0F2A47] block">Day {day}</span>
                              <span className="text-[10px] text-gray-400 font-mono">
                                {new Date(new Date(activeTrip.startDate).getTime() + (day - 1) * 24 * 60 * 60 * 1000).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold bg-[#0F2A47]/10 text-[#0F2A47] px-2 py-1 rounded-md">
                              {count} stops
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-[#0F2A47] text-[#FAF6EF] p-4.5 rounded-xl border border-[#0F2A47] text-xs font-sans mt-4">
                    <span className="font-bold block mb-1">⚡ Dynamic Conflict Monitor</span>
                    Auto-scans and warns if times overlap, or if traveling between distinct locations requires excessive commute hours.
                  </div>
                </div>

                {/* Right Side: Day stops builders */}
                <div className="lg:col-span-2">
                  <ItineraryView
                    trip={activeTrip}
                    currentUser={currentUser}
                    activeDay={activeDay}
                    onUpdateTrip={updateActiveTrip}
                    selectedItemId={selectedItemId}
                    onSelectItem={setSelectedItemId}
                  />
                </div>
              </div>
            )}

            {activeTab === "map" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <MapView
                    itinerary={activeTrip.itinerary}
                    activeDay={activeDay}
                    onSelectItem={(id) => {
                      setSelectedItemId(id);
                      setActiveTab("itinerary"); // Switch to itinerary tab to focus on item!
                    }}
                    selectedItemId={selectedItemId}
                  />
                </div>

                {/* Right sidebar: List of locations of selected route */}
                <div className="lg:col-span-1 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 h-[520px] shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col justify-between">
                  <div>
                    <h3 className="font-sans font-black text-sm text-[#0F2A47] uppercase mb-3 tracking-wide">
                      Day {activeDay} Stop Route Coordinates
                    </h3>
                    
                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                      {activeTrip.itinerary.filter(it => it.dayNumber === activeDay).length === 0 ? (
                        <span className="text-xs text-gray-400 italic block">No coordinate stops mapped for this day.</span>
                      ) : (
                        activeTrip.itinerary
                          .filter(it => it.dayNumber === activeDay)
                          .sort((a, b) => a.startTime.localeCompare(b.startTime))
                          .map((stop, idx) => (
                            <div
                              key={stop.id}
                              onClick={() => setSelectedItemId(stop.id)}
                              className={`p-2.5 rounded-xl border border-gray-100 flex items-center gap-2.5 cursor-pointer ${
                                selectedItemId === stop.id ? "bg-[#FAF6EF] border-[#FF6B4A]" : ""
                              }`}
                            >
                              <div className="w-5.5 h-5.5 rounded-full bg-[#0F2A47] text-white font-mono text-[10px] font-bold flex items-center justify-center">
                                {idx + 1}
                              </div>
                              <div className="min-w-0">
                                <span className="font-sans font-bold text-xs block text-[#0F2A47] truncate">{stop.title}</span>
                                <span className="text-[10px] text-gray-400 font-mono block truncate">{stop.location}</span>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <div className="bg-[#FAF6EF] p-4.5 rounded-xl border border-dashed text-xs text-gray-500 leading-relaxed font-sans">
                    <span className="font-bold text-[#0F2A47] block mb-1">📍 Multi-Stop Route Pathing</span>
                    Dotted route lines and estimated driving/walking pathways are calculated automatically between consecutive day items.
                  </div>
                </div>
              </div>
            )}

            {activeTab === "collab" && (
              <CollabView
                collaborators={activeTrip.collaborators}
                comments={activeTrip.comments}
                activityLogs={activeTrip.activityLog}
                itinerary={activeTrip.itinerary}
                currentUser={currentUser}
                onChangeUserRole={handleChangeUserRole}
                onChangeActiveUser={handleSwitchActiveCollab}
                onAddComment={handleAddComment}
              />
            )}

            {activeTab === "budget" && (
              <BudgetView
                trip={activeTrip}
                onUpdateTrip={updateActiveTrip}
                currentUser={currentUser}
              />
            )}

            {activeTab === "packing" && (
              <PackingView
                trip={activeTrip}
                currentUser={currentUser}
                onUpdateTrip={updateActiveTrip}
              />
            )}

            {activeTab === "ai" && (
              <AIRecommendations
                trip={activeTrip}
                onUpdateTrip={updateActiveTrip}
                currentUser={currentUser}
              />
            )}

            {activeTab === "flights" && (
              <FlightView
                trip={activeTrip}
                currentUser={currentUser}
                onUpdateTrip={updateActiveTrip}
                onTriggerAlert={triggerAlertNotification}
              />
            )}

            {activeTab === "social" && (
              <SocialView
                trip={activeTrip}
                currentUser={currentUser}
                onCloneTrip={handleClonePublicTrip}
              />
            )}

          </div>
        </main>
      </div>
      ) : (
        /* Empty / loading trips fallback state */
        <div className="flex-1 flex flex-col justify-center items-center py-20 text-center font-sans text-sm text-gray-500">
          <RefreshCw className="w-10 h-10 animate-spin text-[#FF6B4A] mb-3" />
          <span>Synchronizing with global travel server database...</span>
        </div>
      )}

      {/* 5. Create New Trip Modal Overlay */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-[#0F2A47]/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleCreateNewTrip}
            className="bg-[#FAF6EF] border-4 border-[#0F2A47] rounded-2xl p-6 max-w-md w-full shadow-[8px_8px_0px_0px_#0F2A47] space-y-4 font-sans text-xs"
          >
            <div className="border-b-2 border-[#0F2A47] pb-2.5">
              <h3 className="font-sans font-black text-base text-[#0F2A47] uppercase flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#FF6B4A] animate-spin-slow" /> Create Travel Itinerary
              </h3>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Trip Title</label>
              <input
                type="text"
                required
                value={newTripName}
                onChange={(e) => setNewTripName(e.target.value)}
                placeholder="e.g. Kyoto Cherry Blossom Crawl"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Main Destination / Region</label>
              <input
                type="text"
                required
                value={newTripDest}
                onChange={(e) => setNewTripDest(e.target.value)}
                placeholder="e.g. Kyoto, Japan"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Start Date</label>
                <input
                  type="date"
                  required
                  value={newTripStart}
                  onChange={(e) => setNewTripStart(e.target.value)}
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">End Date</label>
                <input
                  type="date"
                  required
                  value={newTripEnd}
                  onChange={(e) => setNewTripEnd(e.target.value)}
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Overall Trip Budget ($)</label>
              <input
                type="number"
                required
                value={newTripBudget}
                onChange={(e) => setNewTripBudget(e.target.value)}
                placeholder="4000"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
              />
            </div>

            <div className="flex gap-2.5 justify-end border-t border-gray-200 pt-3.5">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="bg-white border-2 border-[#0F2A47] px-4 py-2 rounded-xl font-bold hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#FF6B4A] border-2 border-[#FF6B4A] text-white px-5 py-2 rounded-xl font-bold hover:bg-[#0F2A47] hover:border-[#0F2A47] transition-colors"
              >
                Create Trip
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. Traveloza Free Quote & Custom AI Planner Modal Overlay */}
      {showQuoteModal && (
        <div className="fixed inset-0 bg-[#0F2A47]/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleCreateQuote}
            className="bg-[#FAF6EF] border-4 border-[#0F2A47] rounded-3xl p-7 max-w-lg w-full shadow-[8px_8px_0px_0px_#00A99D] space-y-5 font-sans text-xs relative overflow-hidden"
          >
            {/* Top gold badge styling */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#00A99D] via-[#D4AF37] to-[#FF6B4A]" />
            
            <div className="border-b-2 border-[#0F2A47] pb-4">
              <span className="text-[10px] font-mono tracking-widest text-[#00A99D] font-bold uppercase block mb-1">TRAVELOZA VIP SERVICE</span>
              <h3 className="font-serif font-bold text-xl text-[#0F2A47] flex items-center gap-2">
                <Sparkle className="w-5 h-5 text-[#D4AF37] animate-pulse" /> Request custom tour proposal
              </h3>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Provide your holiday dreams below. Our Traveloza AI Assistant will instantly draft an immersive luxury itinerary with daily stop estimates, curated local activities, and custom budgets!
            </p>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Dream Destination</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-[#0F2A47]/50" />
                  <input
                    type="text"
                    required
                    value={quoteDest}
                    onChange={(e) => setQuoteDest(e.target.value)}
                    placeholder="e.g. Cappadocia, Turkey"
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl pl-9 pr-3 py-2 bg-white font-bold placeholder:text-gray-300 outline-none focus:border-[#00A99D]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Custom Proposal Name (Optional)</label>
                <input
                  type="text"
                  value={quoteName}
                  onChange={(e) => setQuoteName(e.target.value)}
                  placeholder="e.g. Grand Turkey Balloon Adventure"
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Duration Days</label>
                  <select
                    value={quoteDays}
                    onChange={(e) => setQuoteDays(e.target.value)}
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-bold"
                  >
                    <option value="3">3 Days (Express)</option>
                    <option value="4">4 Days (Standard)</option>
                    <option value="5">5 Days (Classic)</option>
                    <option value="6">6 Days (Premium)</option>
                    <option value="7">7 Days (Grand)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Planned Budget ($)</label>
                  <input
                    type="number"
                    required
                    value={quoteBudget}
                    onChange={(e) => setQuoteBudget(e.target.value)}
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="bg-[#0B1C3F]/5 border border-[#0F2A47]/10 p-4 rounded-2xl flex gap-3">
              <Shield className="w-5 h-5 text-[#00A99D] shrink-0 mt-0.5" />
              <p className="text-[11px] text-gray-500 leading-relaxed">
                <strong className="text-[#0F2A47]">Traveloza Assurance:</strong> Plans are generated via professional travel frameworks and are 100% customizable online with real-time co-planner editing.
              </p>
            </div>

            <div className="flex gap-2.5 justify-end border-t border-gray-200 pt-4">
              <button
                type="button"
                disabled={isGeneratingQuote}
                onClick={() => setShowQuoteModal(false)}
                className="bg-white border-2 border-[#0F2A47] px-4.5 py-2.5 rounded-xl font-bold hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isGeneratingQuote}
                className="bg-[#00A99D] border-2 border-[#00A99D] hover:bg-[#0B1C3F] hover:border-[#0B1C3F] text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isGeneratingQuote ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Drafting Tour...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Tour
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7. Active Trip Settings Modal Overlay */}
      {showSettingsModal && activeTrip && (
        <div className="fixed inset-0 bg-[#0F2A47]/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleSaveTripSettings}
            className="bg-[#FAF6EF] border-4 border-[#0F2A47] rounded-3xl p-6.5 max-w-lg w-full shadow-[8px_8px_0px_0px_#00A99D] space-y-4 font-sans text-xs relative overflow-hidden"
          >
            {/* Top sunset accent strip */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00A99D] via-[#D4AF37] to-[#FF6B4A]" />

            <div className="border-b-2 border-[#0F2A47] pb-3">
              <span className="text-[10px] font-mono tracking-widest text-[#00A99D] font-bold uppercase block mb-1">
                Specifications & Settings
              </span>
              <h3 className="font-serif font-bold text-lg text-[#0F2A47] flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#00A99D] animate-spin-slow" /> Edit Holiday Blueprint
              </h3>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Update the active trip name, geographical destination, scheduled timeline dates, total budget, or background image.
            </p>

            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Trip Title</label>
                <input
                  type="text"
                  required
                  value={editTripName}
                  onChange={(e) => setEditTripName(e.target.value)}
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-semibold outline-none focus:border-[#00A99D]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Main Destination</label>
                <input
                  type="text"
                  required
                  value={editTripDest}
                  onChange={(e) => setEditTripDest(e.target.value)}
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-semibold outline-none focus:border-[#00A99D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Start Date</label>
                  <input
                    type="date"
                    required
                    value={editTripStart}
                    onChange={(e) => setEditTripStart(e.target.value)}
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono outline-none focus:border-[#00A99D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">End Date</label>
                  <input
                    type="date"
                    required
                    value={editTripEnd}
                    onChange={(e) => setEditTripEnd(e.target.value)}
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono outline-none focus:border-[#00A99D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Total Trip Budget ($)</label>
                  <input
                    type="number"
                    required
                    value={editTripBudget}
                    onChange={(e) => setEditTripBudget(e.target.value)}
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono font-bold outline-none focus:border-[#00A99D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-sans font-black text-[#0F2A47] uppercase block">Cover Image URL</label>
                  <input
                    type="text"
                    required
                    value={editTripCover}
                    onChange={(e) => setEditTripCover(e.target.value)}
                    className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-sans outline-none focus:border-[#00A99D] truncate"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
              {/* Dangerous delete button */}
              {trips.length > 1 ? (
                <button
                  type="button"
                  onClick={handleDeleteActiveTrip}
                  className="bg-transparent hover:bg-red-50 text-red-500 text-xs font-bold px-3 py-2.5 rounded-xl border-2 border-transparent hover:border-red-200 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Delete Trip
                </button>
              ) : (
                <div className="text-[10px] text-gray-400 italic font-medium">Must keep 1 trip active</div>
              )}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="bg-white border-2 border-[#0F2A47] px-4.5 py-2.5 rounded-xl font-bold hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#00A99D] border-2 border-[#00A99D] hover:bg-[#0B1C3F] hover:border-[#0B1C3F] text-white px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* 6. Destination Explore Detail Modal */}
      {selectedExploreItem && (
        <div className="fixed inset-0 bg-[#0F2A47]/65 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-[#FAF6EF] border-4 border-[#0F2A47] rounded-3xl max-w-2xl w-full shadow-[8px_8px_0px_0px_#0F2A47] overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-[#0F2A47] text-white p-4 flex justify-between items-center border-b-4 border-[#0F2A47]">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[#00A99D] uppercase font-bold block">DESTINATION DEEP BRIEFING</span>
                <h3 className="font-serif font-black text-lg text-white leading-none uppercase">{selectedExploreItem.name}</h3>
              </div>
              <button
                onClick={() => setSelectedExploreItem(null)}
                className="text-gray-400 hover:text-white font-black text-sm p-1"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#0F2A47]">
              {/* Photo Banner */}
              <div className="h-48 rounded-2xl border-2 border-[#0F2A47] relative cinematic-pic-container">
                <img
                  src={selectedExploreItem.image}
                  alt={selectedExploreItem.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover cinematic-pic"
                />
                <div className="absolute bottom-3 left-3 bg-[#0F2A47] text-white font-bold px-3 py-1 rounded-lg z-10">
                  ⭐ {selectedExploreItem.rating} Rating
                </div>
              </div>

              {/* Tagline */}
              <p className="font-sans font-black italic text-[#00A99D] text-sm border-l-4 border-[#00A99D] pl-3">
                "{selectedExploreItem.tagline}"
              </p>

              {/* Description */}
              <p className="leading-relaxed text-gray-600">
                {selectedExploreItem.description}
              </p>

              {/* Details Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-1.5 text-[#00A99D] font-bold uppercase text-[10px] mb-1">
                    <DollarSign className="w-3.5 h-3.5" /> Budget Estimate
                  </div>
                  <p className="font-bold text-[#0F2A47]">{selectedExploreItem.details.budget}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-1.5 text-[#FF6B4A] font-bold uppercase text-[10px] mb-1">
                    <Globe className="w-3.5 h-3.5" /> Stays & Lodging
                  </div>
                  <p className="font-bold text-[#0F2A47]">{selectedExploreItem.details.stay}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-1.5 text-blue-500 font-bold uppercase text-[10px] mb-1">
                    <MapPin className="w-3.5 h-3.5" /> Geography & Environment
                  </div>
                  <p className="font-bold text-[#0F2A47]">{selectedExploreItem.details.location}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-1.5 text-[#D4AF37] font-bold uppercase text-[10px] mb-1">
                    <Plane className="w-3.5 h-3.5" /> Transit & Logistics
                  </div>
                  <p className="font-bold text-[#0F2A47]">{selectedExploreItem.details.travel}</p>
                </div>
              </div>

              {/* Country Dossier & Protocols */}
              {(() => {
                const dossier = getCountryDetails(selectedExploreItem.name);
                return (
                  <div className="bg-[#FAF6EF] border-2 border-[#0F2A47] rounded-2xl p-4.5 space-y-4 shadow-[3px_3px_0px_0px_#0F2A47]">
                    <div className="flex justify-between items-center border-b border-[#0F2A47]/25 pb-2">
                      <h4 className="font-sans font-black text-xs text-[#0F2A47] uppercase tracking-wider flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-[#00A99D]" /> {dossier.country} Official Dossier
                      </h4>
                      <span className="text-[9px] font-mono font-bold bg-[#00A99D] text-white px-2 py-0.5 rounded-full uppercase">
                        Protocol Profile
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 text-[10px]">
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-gray-500 font-mono block uppercase">Capital Hub</span>
                        <span className="font-bold text-[#0F2A47] block">{dossier.capital}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-gray-500 font-mono block uppercase">Official Language</span>
                        <span className="font-bold text-[#0F2A47] block flex items-center gap-1">
                          <Languages className="w-3.5 h-3.5 text-[#FF6B4A]" /> {dossier.language}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-gray-500 font-mono block uppercase">Currency Code</span>
                        <span className="font-bold text-[#0F2A47] block flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-[#D4AF37]" /> {dossier.currency}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-gray-500 font-mono block uppercase">Electrical Plugs</span>
                        <span className="font-bold text-[#0F2A47] block flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-amber-500" /> {dossier.plugs}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-gray-500 font-mono block uppercase">Visa Guideline</span>
                        <span className="font-bold text-[#0F2A47] block">{dossier.visas}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-gray-500 font-mono block uppercase">Best Seasonality</span>
                        <span className="font-bold text-[#0F2A47] block">{dossier.seasons}</span>
                      </div>
                    </div>

                    <div className="bg-white border border-[#0F2A47]/15 p-3 rounded-xl space-y-2.5">
                      <div className="flex items-start gap-2 text-[#0F2A47]">
                        <AlertTriangle className="w-4 h-4 text-[#FF6B4A] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] font-black uppercase text-[#FF6B4A] block leading-none">LOCAL TIPPING RULE</span>
                          <p className="text-[10px] text-gray-600 mt-1 leading-relaxed">{dossier.tips}</p>
                        </div>
                      </div>

                      <div className="border-t border-gray-100 pt-2">
                        <span className="text-[9px] font-black uppercase text-gray-400 block tracking-wider mb-1.5">CULTURAL DO'S & PROTOCOLS</span>
                        <ul className="space-y-1.5">
                          {dossier.customs.map((customText, cIdx) => (
                            <li key={cIdx} className="flex items-start gap-1.5 text-gray-600 text-[10px] leading-relaxed">
                              <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{customText}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 border-t border-gray-100 p-4 flex justify-end gap-3">
              <button
                onClick={() => setSelectedExploreItem(null)}
                className="bg-white border-2 border-[#0F2A47] text-[#0F2A47] px-4 py-2 rounded-xl font-bold cursor-pointer hover:bg-gray-100 text-xs"
              >
                Close Briefing
              </button>
              <button
                onClick={() => {
                  setSelectedExploreItem(null);
                  if (isLoggedIn) {
                    setNewTripDest(selectedExploreItem.name);
                    setNewTripName(`Adventure in ${selectedExploreItem.name.split(',')[0]}`);
                    setShowCreateModal(true);
                  } else {
                    setAuthTab("signup");
                    setNewTripDest(selectedExploreItem.name);
                    setNewTripName(`Adventure in ${selectedExploreItem.name.split(',')[0]}`);
                    triggerAlertNotification(`📍 Pre-selected ${selectedExploreItem.name}! Complete the 'Create Account' form to automatically build this trip.`);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="bg-[#00A99D] text-white px-5 py-2 rounded-xl font-bold hover:bg-[#FF6B4A] transition-all flex items-center gap-1.5 cursor-pointer text-xs"
              >
                <Compass className="w-4 h-4" /> Plan My Itinerary Here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Floating AI Travel Concierge Widget */}
      <div className="fixed bottom-6 right-6 z-50 font-sans text-xs">
        {isChatOpen ? (
          <div className="bg-[#0B1C3F] border-2 border-[#00A99D]/40 rounded-3xl w-80 md:w-96 shadow-[0px_8px_32px_rgba(0,0,0,0.24)] overflow-hidden flex flex-col h-[500px] transition-all relative text-white">
            
            {/* Header */}
            <div className="bg-[#0F2A47] p-3.5 border-b border-white/10 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <img
                    src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100"
                    alt="AI Concierge"
                    className="w-8 h-8 rounded-full object-cover border border-[#00A99D]"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-[#0F2A47]" />
                </div>
                <div>
                  <h4 className="font-bold text-white leading-none">WHERE NEXT AI Concierge</h4>
                  <span className="text-[9px] text-[#00A99D] font-mono uppercase tracking-widest font-black block mt-0.5 animate-pulse">Ask Custom Details</span>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-gray-400 hover:text-white font-bold p-1 text-sm cursor-pointer"
                title="Minimize Concierge Chat"
              >
                ✕
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-white/10 text-[#0F2A47]">
              {chatBotMessages.map((msg, i) => (
                <div
                  key={msg.id || i}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 leading-relaxed text-xs ${
                      msg.sender === "user"
                        ? "bg-[#00A99D] text-white font-bold rounded-tr-none"
                        : "bg-white/10 text-gray-200 rounded-tl-none border border-white/5"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatbotLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/10 text-gray-300 font-bold rounded-2xl rounded-tl-none p-3 border border-white/5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A99D] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A99D] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A99D] animate-bounce [animation-delay:0.4s]" />
                    <span className="text-[10px] text-gray-400 font-mono pl-1 uppercase">AI is researching custom spots...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Chips suggestions */}
            <div className="px-3 py-2 bg-[#0F2A47]/40 border-t border-white/5 space-y-1.5">
              <span className="text-[8px] font-mono tracking-wider text-gray-400 uppercase font-black">QUICK CO-PLAN ASK CATEGORIES:</span>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => handleChatbotQuickAsk("budget")}
                  className="bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full px-2.5 py-1 text-[9px] font-bold transition-all cursor-pointer"
                >
                  💸 Budget Guide
                </button>
                <button
                  type="button"
                  onClick={() => handleChatbotQuickAsk("stay")}
                  className="bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full px-2.5 py-1 text-[9px] font-bold transition-all cursor-pointer"
                >
                  🏨 Stay & Stays
                </button>
                <button
                  type="button"
                  onClick={() => handleChatbotQuickAsk("location")}
                  className="bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full px-2.5 py-1 text-[9px] font-bold transition-all cursor-pointer"
                >
                  🗺️ Geography Info
                </button>
                <button
                  type="button"
                  onClick={() => handleChatbotQuickAsk("travel")}
                  className="bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-full px-2.5 py-1 text-[9px] font-bold transition-all cursor-pointer"
                >
                  ✈️ Travel Transit
                </button>
              </div>
            </div>

            {/* Send input form */}
            <form
              onSubmit={handleChatbotMessageSubmit}
              className="p-3 bg-[#0F2A47] border-t border-white/10 flex gap-2"
            >
              <input
                type="text"
                value={chatSearchValue}
                onChange={(e) => setChatSearchValue(e.target.value)}
                placeholder="Ask about budget, stays, packing lists..."
                className="w-full text-xs bg-white/10 border border-white/10 rounded-xl px-3 py-2.5 text-white font-bold outline-none focus:border-[#00A99D] placeholder-gray-400"
              />
              <button
                type="submit"
                className="bg-[#00A99D] hover:bg-[#FF6B4A] text-white p-2.5 rounded-xl transition-all shadow-md shrink-0 flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="bg-[#0F2A47] hover:bg-[#00A99D] border-2 border-[#00A99D] text-white font-bold px-4 py-3 rounded-full flex items-center gap-2 shadow-[0px_4px_20px_rgba(0,169,157,0.35)] transition-all animate-bounce-slow cursor-pointer"
          >
            <MessageSquare className="w-4.5 h-4.5 text-[#00A99D] animate-pulse" />
            <span className="text-xs tracking-wider">Chat with WHERE NEXT AI</span>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-[#0F2A47] animate-ping" />
          </button>
        )}
      </div>

    </div>
  );
}
