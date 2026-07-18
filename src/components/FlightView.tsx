/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Interactive Flight & Hotel Bookings / Tickets Hub
 */

import React, { useState } from "react";
import { 
  Plane, AlertTriangle, FileText, Plus, CheckCircle, RefreshCw, Bell, Info,
  Hotel, Star, Compass, DollarSign, Calendar, MapPin, Coffee, Wifi, Sparkles, Key, Tag
} from "lucide-react";
import { Flight, Collaborator, Trip, HotelBooking } from "../types";

interface FlightViewProps {
  trip: Trip;
  currentUser: Collaborator;
  onUpdateTrip: (updatedTrip: Trip) => void;
  onTriggerAlert: (alertText: string) => void;
}

export default function FlightView({ trip, currentUser, onUpdateTrip, onTriggerAlert }: FlightViewProps) {
  // Tab within Bookings Hub
  const [subTab, setSubTab] = useState<"flights" | "hotels">("flights");
  
  // Right side list toggle
  const [rightView, setRightView] = useState<"tickets" | "hotels">("tickets");

  // Flight states
  const [flightNum, setFlightNum] = useState("");
  const [airline, setAirline] = useState("Emirates");
  const [depCity, setDepCity] = useState("EWR");
  const [arrCity, setArrCity] = useState("LIS");
  const [depTime, setDepTime] = useState("18:00");
  const [arrTime, setArrTime] = useState("06:15");
  const [gate, setGate] = useState("A12");
  const [pnrText, setPnrText] = useState("");
  const [isManualFlight, setIsManualFlight] = useState(false);

  // Hotel search form states
  const [guestsCount, setGuestsCount] = useState("2");
  const [roomCategory, setRoomCategory] = useState("all");

  // Dynamic lists based on current destination
  const destName = trip.destination.split(',')[0].trim() || "Destination";

  const flightOptions = [
    { id: "fl-opt-1", airline: "Emirates", code: "EK", flightNo: "EK201", price: 850, duration: "8h 15m", stops: "Direct", departure: "14:15", arrival: "22:30", gate: "B12" },
    { id: "fl-opt-2", airline: "Singapore Airlines", code: "SQ", flightNo: "SQ22", price: 920, duration: "9h 30m", stops: "Direct", departure: "16:45", arrival: "02:15", gate: "A4" },
    { id: "fl-opt-3", airline: "Qatar Airways", code: "QR", flightNo: "QR702", price: 890, duration: "11h 10m", stops: "1 Stop (DOH)", departure: "11:20", arrival: "22:30", gate: "C2" },
    { id: "fl-opt-4", airline: "Delta Air Lines", code: "DL", flightNo: "DL48", price: 750, duration: "8h 45m", stops: "Direct", departure: "18:00", arrival: "06:45", gate: "D90" },
    { id: "fl-opt-5", airline: "Lufthansa", code: "LH", flightNo: "LH401", price: 680, duration: "10h 05m", stops: "1 Stop (FRA)", departure: "17:30", arrival: "05:35", gate: "F14" },
    { id: "fl-opt-6", airline: "British Airways", code: "BA", flightNo: "BA178", price: 640, duration: "10h 25m", stops: "1 Stop (LHR)", departure: "19:00", arrival: "07:25", gate: "E22" }
  ];

  const hotelOptions = [
    { id: "ht-opt-1", name: `The Ritz-Carlton, ${destName}`, stars: 5, rating: 4.9, price: 550, type: "Presidential Ocean View Suite", amenities: ["Free Wifi", "Luxury Spa", "Infinity Pool", "24/7 Gym", "Butler Service"], image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600" },
    { id: "ht-opt-2", name: `Four Seasons Resort, ${destName}`, stars: 5, rating: 4.8, price: 490, type: "Deluxe King Room", amenities: ["Free Wifi", "Heated Pool", "Garden Spa", "Acoustic Bar"], image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600" },
    { id: "ht-opt-3", name: `Marriott Premium Lagoon, ${destName}`, stars: 5, rating: 4.7, price: 290, type: "Executive Garden Suite", amenities: ["Free Wifi", "Lagoon Pool", "Breakfast Included", "Free Shuttle"], image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600" },
    { id: "ht-opt-4", name: `Hilton Skyline Inn, ${destName}`, stars: 4, rating: 4.5, price: 180, type: "Standard Queen Bed", amenities: ["Free Wifi", "Rooftop Lounge", "Fitness Center"], image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600" },
    { id: "ht-opt-5", name: `Smart Capsule & Pods Co, ${destName}`, stars: 3, rating: 4.3, price: 49, type: "Premium Tech Smart Pod", amenities: ["High Speed Wifi", "Shared Showers", "USB Chargers"], image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600" },
    { id: "ht-opt-6", name: `Backpackers Paradise Lodge, ${destName}`, stars: 2, rating: 4.4, price: 28, type: "10-Bed Cozy Dorm Room", amenities: ["Free Wifi", "Rooftop Bar", "Shared Kitchen"], image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600" }
  ];

  // Helper to get number of nights between start and end dates
  const getStayNights = () => {
    try {
      const checkIn = new Date(trip.startDate);
      const checkOut = new Date(trip.endDate);
      const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
      const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return nights || 4;
    } catch {
      return 4;
    }
  };

  const stayNights = getStayNights();

  // Trigger alert simulations
  const simulateFlightUpdate = (flight: Flight, type: 'gate' | 'delay') => {
    let updatedFlight = { ...flight };
    let alertMsg = "";

    if (type === 'gate') {
      const gates = ["A12", "B24", "C48", "D90", "F14", "H8"];
      const newGate = gates[Math.floor(Math.random() * gates.length)];
      updatedFlight.gate = newGate;
      alertMsg = `✈️ Flight alert: ${flight.airline} ${flight.flightNumber} gate changed to ${newGate}!`;
    } else {
      updatedFlight.status = "delayed";
      alertMsg = `⚠️ Delay warning: ${flight.airline} ${flight.flightNumber} is delayed by 45 minutes due to air traffic control!`;
    }

    const updatedFlights = trip.flights.map(f => f.id === flight.id ? updatedFlight : f);
    
    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: "System Monitor",
      action: alertMsg,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      flights: updatedFlights,
      activityLog: [newLog, ...trip.activityLog]
    });

    onTriggerAlert(alertMsg);
  };

  // Add flight (Manual Form)
  const handleAddManualFlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flightNum.trim() || !depCity || !arrCity) return;

    const newFlight: Flight = {
      id: "fl-" + Date.now(),
      tripId: trip.id,
      flightNumber: flightNum.toUpperCase(),
      airline,
      departureCity: depCity.toUpperCase(),
      arrivalCity: arrCity.toUpperCase(),
      departureTime: depTime,
      arrivalTime: arrTime,
      gate: gate || "TBD",
      status: "on-time"
    };

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `linked manual flight ticket ${newFlight.flightNumber} to ${newFlight.arrivalCity}`,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      flights: [...trip.flights, newFlight],
      activityLog: [newLog, ...trip.activityLog]
    });

    setFlightNum("");
    setRightView("tickets");
    onTriggerAlert(`🎟️ Manually linked ${newFlight.airline} ticket ${newFlight.flightNumber}!`);
  };

  // Book airline from options
  const handleBookFlightOption = (opt: typeof flightOptions[0]) => {
    const code = trip.destination.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, "LIS");

    const newFlight: Flight = {
      id: "fl-" + Date.now(),
      tripId: trip.id,
      flightNumber: opt.flightNo,
      airline: opt.airline,
      departureCity: "EWR",
      arrivalCity: code,
      departureTime: opt.departure,
      arrivalTime: opt.arrival,
      gate: opt.gate,
      status: "on-time"
    };

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `booked flight ticket with ${opt.airline} to ${destName} for $${opt.price}`,
      timestamp: new Date().toISOString()
    };

    // Automatically add to budget expenses!
    const newExpense = {
      id: "exp-hotel-" + Date.now(),
      tripId: trip.id,
      title: `Flight ticket: ${opt.airline} (${opt.flightNo})`,
      amount: opt.price,
      category: "transport",
      date: trip.startDate,
      paidById: currentUser.id,
      splitWithIds: trip.collaborators.map(c => c.id)
    };

    onUpdateTrip({
      ...trip,
      flights: [...trip.flights, newFlight],
      expenses: [...trip.expenses, newExpense],
      activityLog: [newLog, ...trip.activityLog]
    });

    setRightView("tickets");
    onTriggerAlert(`✈️ Flight ticket booked successfully! ${opt.airline} (${opt.flightNo}) linked to boarding portal.`);
  };

  // Book hotel from options
  const handleBookHotelOption = (ht: typeof hotelOptions[0]) => {
    const totalCost = ht.price * stayNights;
    const newBooking: HotelBooking = {
      id: "hb-" + Date.now(),
      tripId: trip.id,
      hotelName: ht.name,
      roomType: ht.type,
      pricePerNight: ht.price,
      nights: stayNights,
      checkInDate: trip.startDate,
      checkOutDate: trip.endDate,
      status: "booked",
      image: ht.image,
      rating: ht.rating
    };

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `booked ${stayNights} nights at ${ht.name} (${ht.type})`,
      timestamp: new Date().toISOString()
    };

    // Automatically inject lodging expense to the splits system!
    const newExpense = {
      id: "exp-hotel-" + Date.now(),
      tripId: trip.id,
      title: `${stayNights} Nights: ${ht.name}`,
      amount: totalCost,
      category: "lodging",
      date: trip.startDate,
      paidById: currentUser.id,
      splitWithIds: trip.collaborators.map(c => c.id)
    };

    const updatedBookings = [...(trip.hotelBookings || []), newBooking];

    onUpdateTrip({
      ...trip,
      hotelBookings: updatedBookings,
      expenses: [...trip.expenses, newExpense],
      activityLog: [newLog, ...trip.activityLog]
    });

    setRightView("hotels");
    onTriggerAlert(`🏨 Hotel stay booked successfully! Locked in ${stayNights} nights at ${ht.name}. Check-in voucher generated!`);
  };

  // Import flight confirmation code (PNR parser)
  const handleImportPNR = () => {
    if (!pnrText.trim()) return;

    const words = pnrText.toUpperCase().split(" ");
    let parsedNum = "TP208";
    let parsedAirline = "TAP Air Portugal";
    let parsedDep = "EWR";
    let parsedArr = "LIS";

    if (words.length >= 3) {
      parsedNum = words[0];
      parsedDep = words[1];
      parsedArr = words[2];
      
      if (parsedNum.startsWith("EK")) parsedAirline = "Emirates";
      else if (parsedNum.startsWith("AA")) parsedAirline = "American Airlines";
      else if (parsedNum.startsWith("SQ")) parsedAirline = "Singapore Airlines";
      else if (parsedNum.startsWith("QR")) parsedAirline = "Qatar Airways";
      else if (parsedNum.startsWith("DL")) parsedAirline = "Delta Air Lines";
    }

    const newFlight: Flight = {
      id: "fl-" + Date.now(),
      tripId: trip.id,
      flightNumber: parsedNum,
      airline: parsedAirline,
      departureCity: parsedDep,
      arrivalCity: parsedArr,
      departureTime: "17:30",
      arrivalTime: "05:45",
      gate: "B12",
      status: "on-time"
    };

    onUpdateTrip({
      ...trip,
      flights: [...trip.flights, newFlight]
    });

    setPnrText("");
    setRightView("tickets");
    onTriggerAlert(`🎟️ PNR code parsed! Linked ${newFlight.airline} ticket ${newFlight.flightNumber}!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT AREA: Finder & Booker Portal (lg:col-span-7) */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Sub-Tabs Selector Header */}
        <div className="bg-[#FAF6EF] border-2 border-[#0F2A47] rounded-2xl p-4 shadow-[4px_4px_0px_0px_#0F2A47] flex justify-between items-center flex-wrap gap-4">
          <div>
            <h3 className="font-serif font-black text-base text-[#0F2A47] uppercase leading-none">Bookings & Logistics finder</h3>
            <span className="text-[10px] text-[#00A99D] font-mono tracking-widest font-black uppercase mt-1 block">Live pricing to: {destName}</span>
          </div>

          <div className="bg-[#0F2A47] p-1 rounded-xl flex gap-1">
            <button
              onClick={() => setSubTab("flights")}
              className={`px-4 py-2 rounded-lg text-[10px] font-sans font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                subTab === "flights"
                  ? "bg-[#00A99D] text-white"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              <Plane className="w-3.5 h-3.5" /> Flights
            </button>
            <button
              onClick={() => setSubTab("hotels")}
              className={`px-4 py-2 rounded-lg text-[10px] font-sans font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                subTab === "hotels"
                  ? "bg-[#00A99D] text-white"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              <Hotel className="w-3.5 h-3.5" /> Hotel Suites
            </button>
          </div>
        </div>

        {/* FLIGHT FINDER SECTION */}
        {subTab === "flights" && (
          <div className="space-y-6">
            
            {/* Quick Link manual widget and PNR parser */}
            <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47]">
              <div className="flex justify-between items-center mb-3.5 border-b pb-2">
                <h4 className="font-sans font-bold text-xs text-[#0F2A47] uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-[#FF6B4A]" /> Custom Flight Code Binder
                </h4>
                <button
                  onClick={() => setIsManualFlight(!isManualFlight)}
                  className="text-[10px] font-sans font-black uppercase text-[#FF6B4A] hover:underline"
                >
                  {isManualFlight ? "🎟️ Use Easy Import" : "✍️ Manual Form"}
                </button>
              </div>

              {!isManualFlight ? (
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={pnrText}
                      onChange={(e) => setPnrText(e.target.value)}
                      placeholder="Paste Booking Code, e.g. EK201 EWR LIS"
                      className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none font-mono placeholder-gray-400 bg-white"
                    />
                  </div>
                  <button
                    onClick={handleImportPNR}
                    className="bg-[#0F2A47] hover:bg-[#00A99D] text-white font-bold text-xs px-4 rounded-xl transition-colors shrink-0 cursor-pointer"
                  >
                    Import Code
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAddManualFlight} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-gray-500 block uppercase mb-1">Airline</label>
                    <select
                      value={airline}
                      onChange={(e) => setAirline(e.target.value)}
                      className="w-full text-xs border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none bg-white font-sans"
                    >
                      <option value="Emirates">Emirates</option>
                      <option value="Singapore Airlines">Singapore Airlines</option>
                      <option value="Qatar Airways">Qatar Airways</option>
                      <option value="Delta Air Lines">Delta Air Lines</option>
                      <option value="British Airways">British Airways</option>
                      <option value="Lufthansa">Lufthansa</option>
                      <option value="TAP Air Portugal">TAP Air Portugal</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-500 block uppercase mb-1">Flight No</label>
                    <input
                      type="text"
                      required
                      value={flightNum}
                      onChange={(e) => setFlightNum(e.target.value)}
                      placeholder="EK201"
                      className="w-full text-xs border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none font-mono uppercase bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-500 block uppercase mb-1">Departure</label>
                    <input
                      type="text"
                      value={depCity}
                      onChange={(e) => setDepCity(e.target.value)}
                      className="w-full text-xs border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none font-mono uppercase bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-500 block uppercase mb-1">Arrival</label>
                    <input
                      type="text"
                      value={arrCity}
                      onChange={(e) => setArrCity(e.target.value)}
                      className="w-full text-xs border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none font-mono uppercase bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-500 block uppercase mb-1">Gate / Seat</label>
                    <input
                      type="text"
                      value={gate}
                      onChange={(e) => setGate(e.target.value)}
                      className="w-full text-xs border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none font-mono uppercase bg-white"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-[#FF6B4A] hover:bg-[#0F2A47] text-white text-xs font-bold py-1.5 rounded-xl border border-[#FF6B4A] transition-colors cursor-pointer"
                    >
                      Link Manual
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Live Flight Ticket Options List */}
            <div className="space-y-3.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono tracking-widest text-gray-400 font-bold uppercase">AVAILABLE TICKET ROUTES & CARRIERS:</span>
                <span className="text-[10px] text-gray-400 font-sans italic">Rates update live</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {flightOptions.map((opt) => (
                  <div 
                    key={opt.id}
                    className="bg-white border-2 border-[#0F2A47] rounded-2xl p-4 hover:shadow-[4px_4px_0px_0px_#00A99D] transition-all flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      {/* Logo header */}
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-lg bg-[#0F2A47] text-white flex items-center justify-center font-mono text-[9px] font-bold">
                            {opt.code}
                          </div>
                          <div>
                            <span className="font-sans font-black text-xs text-[#0F2A47] leading-none block">{opt.airline}</span>
                            <span className="text-[9px] text-gray-400 font-mono">{opt.flightNo} • Economy Saver</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs font-black text-[#00A99D]">${opt.price}</span>
                      </div>

                      {/* Timeline graphic */}
                      <div className="grid grid-cols-3 items-center gap-1 my-3 text-center">
                        <div className="text-left">
                          <span className="font-mono font-bold text-xs text-[#0F2A47] block">{opt.departure}</span>
                          <span className="text-[8px] text-gray-400 font-mono">EWR Hub</span>
                        </div>
                        <div className="relative">
                          <span className="text-[8px] text-[#FF6B4A] font-mono tracking-tighter block mb-0.5">{opt.stops}</span>
                          <div className="h-0.5 w-full bg-gray-200 relative">
                            <Plane className="w-3 h-3 text-[#00A99D] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform rotate-45" />
                          </div>
                          <span className="text-[7px] text-gray-400 font-mono block mt-1">{opt.duration}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-xs text-[#0F2A47] block">{opt.arrival}</span>
                          <span className="text-[8px] text-gray-400 font-mono uppercase">{trip.destination.substring(0, 3)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBookFlightOption(opt)}
                      className="w-full bg-gray-50 border border-gray-200 group-hover:bg-[#00A99D] group-hover:text-white group-hover:border-[#00A99D] text-[#0F2A47] text-[10px] font-sans font-black uppercase tracking-wider py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Book Ticket
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* HOTEL SUITES SECTION */}
        {subTab === "hotels" && (
          <div className="space-y-6">
            
            {/* Filter Search Header widget */}
            <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-4 shadow-[4px_4px_0px_0px_#0F2A47] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-[9px] font-bold text-gray-500 uppercase block mb-1">Guests / Pods</label>
                <select
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(e.target.value)}
                  className="w-full border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none bg-white font-sans text-xs"
                >
                  <option value="1">1 Guest (Solo)</option>
                  <option value="2">2 Guests (Couple)</option>
                  <option value="4">4 Guests (Group)</option>
                </select>
              </div>
              <div>
                <label className="text-[9px] font-bold text-gray-500 uppercase block mb-1">Stay Category</label>
                <select
                  value={roomCategory}
                  onChange={(e) => setRoomCategory(e.target.value)}
                  className="w-full border-2 border-[#0F2A47] rounded-xl p-1.5 outline-none bg-white font-sans text-xs"
                >
                  <option value="all">🏢 All Stays</option>
                  <option value="luxury">💎 Luxury Star</option>
                  <option value="budget">🎒 Backpacker & Pods</option>
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1 flex items-end">
                <div className="bg-[#FAF6EF] w-full border border-dashed border-[#0F2A47] p-2 rounded-xl text-center text-[9px] font-mono text-gray-500">
                  <Calendar className="w-3.5 h-3.5 text-[#00A99D] inline mr-1" /> {stayNights} nights auto-linked
                </div>
              </div>
            </div>

            {/* Hotel Cards List */}
            <div className="space-y-4">
              {hotelOptions
                .filter((ht) => {
                  if (roomCategory === "luxury") return ht.stars === 5;
                  if (roomCategory === "budget") return ht.stars <= 3;
                  return true;
                })
                .map((ht) => (
                  <div 
                    key={ht.id}
                    className="bg-white border-2 border-[#0F2A47] rounded-3xl overflow-hidden shadow-sm hover:shadow-[4px_4px_0px_0px_#00A99D] transition-all flex flex-col sm:flex-row group"
                  >
                    {/* Hotel Pic with high fidelity cinematic-pic classes */}
                    <div className="w-full sm:w-48 h-40 sm:h-auto overflow-hidden relative cinematic-pic-container bg-gray-100 border-b-2 sm:border-b-0 sm:border-r-2 border-[#0F2A47]">
                      <img 
                        src={ht.image} 
                        alt={ht.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover cinematic-pic"
                      />
                      <div className="absolute top-2 left-2 bg-[#0F2A47] text-white text-[8px] font-mono font-bold px-2 py-0.5 rounded">
                        ★ {ht.rating}
                      </div>
                    </div>

                    {/* Hotel Details info */}
                    <div className="flex-1 p-4 flex flex-col justify-between space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-1 mb-0.5">
                              {Array.from({ length: ht.stars }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-[#D4AF37] stroke-[#D4AF37]" />
                              ))}
                            </div>
                            <h4 className="font-sans font-black text-xs text-[#0F2A47] uppercase leading-tight group-hover:text-[#00A99D] transition-colors">{ht.name}</h4>
                            <span className="text-[10px] text-[#FF6B4A] font-bold block mt-0.5">{ht.type}</span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono font-black text-sm text-[#0F2A47] block">${ht.price}</span>
                            <span className="text-[8px] text-gray-400 font-mono uppercase block">per night</span>
                          </div>
                        </div>

                        {/* Amenities pills */}
                        <div className="flex flex-wrap gap-1.5 pt-2.5">
                          {ht.amenities.map((am, idx) => (
                            <span 
                              key={idx} 
                              className="bg-gray-100 text-[#0F2A47] text-[8px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
                            >
                              {am.includes("Wifi") && <Wifi className="w-2.5 h-2.5" />}
                              {am.includes("Spa") && <Sparkles className="w-2.5 h-2.5 text-[#D4AF37]" />}
                              {am.includes("Pool") && <Coffee className="w-2.5 h-2.5" />}
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-gray-100 pt-3 flex justify-between items-center flex-wrap gap-2">
                        <span className="text-[9px] font-mono text-gray-400 uppercase">Est. total: <strong className="text-[#0F2A47]">${ht.price * stayNights}</strong> ({stayNights} Nights)</span>
                        <button
                          onClick={() => handleBookHotelOption(ht)}
                          className="bg-[#00A99D] hover:bg-[#FF6B4A] text-white text-[10px] font-sans font-black uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Key className="w-3 h-3" /> Book stay
                        </button>
                      </div>
                    </div>

                  </div>
                ))}
            </div>

          </div>
        )}

      </div>

      {/* RIGHT AREA: Real-time vouchers, passes & alert triggers (lg:col-span-5) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Real-time flight monitor simulation */}
        <div className="bg-[#0F2A47] text-[#FAF6EF] rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#FF6B4A]" />
          
          <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-300 mb-2 flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-[#FF6B4A]" /> Live Alert Center
          </h4>
          <p className="text-[11px] text-gray-300 leading-relaxed mb-4">
            Test real-time flight telemetry triggers. Simulates instant gate revisions and delay messages for any booked ticket.
          </p>

          <div className="space-y-2.5">
            {trip.flights.length === 0 ? (
              <span className="text-[10px] text-gray-400 block italic">Book or import a flight ticket on the left to activate alert simulator.</span>
            ) : (
              trip.flights.map((f) => (
                <div key={f.id} className="bg-white/10 p-3 rounded-xl border border-white/15 flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[10px] font-bold text-white">{f.airline} ({f.flightNumber})</span>
                    <span className="text-[8px] bg-[#FF6B4A]/20 text-[#FF6B4A] font-mono px-1.5 py-0.5 rounded font-bold uppercase">{f.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => simulateFlightUpdate(f, 'gate')}
                      className="bg-white/10 hover:bg-white hover:text-[#0F2A47] text-[10px] font-bold py-1 rounded-lg transition-colors border border-white/20 cursor-pointer"
                    >
                      Gate Change Alert
                    </button>
                    <button
                      onClick={() => simulateFlightUpdate(f, 'delay')}
                      className="bg-red-500/80 hover:bg-red-500 text-white text-[10px] font-bold py-1 rounded-lg transition-colors border border-red-600 cursor-pointer"
                    >
                      Delay Warning
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Boarding Passes and Hotel Vouchers lists */}
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col min-h-[460px]">
          
          {/* Header with selector */}
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <h4 className="font-sans font-bold text-xs text-[#0F2A47] uppercase tracking-wider">
              {rightView === "tickets" ? "🎟️ Active Boarding passes" : "🔑 Hotel Vouchers"}
            </h4>

            <div className="bg-gray-100 p-0.5 rounded-lg flex">
              <button
                onClick={() => setRightView("tickets")}
                className={`px-2.5 py-1 rounded-md text-[9px] font-sans font-bold uppercase cursor-pointer transition-all ${
                  rightView === "tickets" ? "bg-white text-[#0F2A47] shadow-xs" : "text-gray-500"
                }`}
              >
                Passes ({trip.flights.length})
              </button>
              <button
                onClick={() => setRightView("hotels")}
                className={`px-2.5 py-1 rounded-md text-[9px] font-sans font-bold uppercase cursor-pointer transition-all ${
                  rightView === "hotels" ? "bg-white text-[#0F2A47] shadow-xs" : "text-gray-500"
                }`}
              >
                Vouchers ({trip.hotelBookings?.length || 0})
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 max-h-[380px] pr-1 scrollbar-none">
            
            {/* RENDER TICKETS */}
            {rightView === "tickets" && (
              trip.flights.length === 0 ? (
                <div className="text-center py-20 text-gray-400 font-sans text-xs">
                  <Plane className="w-10 h-10 stroke-1 mx-auto mb-2 opacity-50 transform rotate-45 text-[#00A99D]" />
                  No airline tickets booked yet.<br />Use the Flights Finder to lock in an option!
                </div>
              ) : (
                trip.flights.map((flight) => (
                  <div
                    key={flight.id}
                    className="bg-[#FAF6EF] rounded-xl border-2 border-[#0F2A47] overflow-hidden shadow-xs relative flex flex-col"
                  >
                    {/* Ticket core */}
                    <div className="p-4 border-b-2 border-dashed border-[#0F2A47] relative">
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="font-mono text-[9px] font-black text-[#FF6B4A] bg-[#0F2A47] px-1.5 py-0.5 rounded">
                          BOARDING TICKET
                        </span>
                        <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                          flight.status === "on-time" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {flight.status}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-sans font-black text-2xl text-[#0F2A47] leading-none block">{flight.departureCity}</span>
                          <span className="text-[7px] text-gray-400 font-mono uppercase">EWR Airport</span>
                        </div>
                        <div className="flex-1 px-4 flex items-center gap-1 justify-center">
                          <Plane className="w-3.5 h-3.5 text-[#0F2A47] transform rotate-45 shrink-0" />
                        </div>
                        <div className="text-right">
                          <span className="font-sans font-black text-2xl text-[#0F2A47] leading-none block">{flight.arrivalCity}</span>
                          <span className="text-[7px] text-gray-400 font-mono uppercase">{destName} Hub</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-gray-200/60 pt-2.5 mt-2.5 text-[10px] font-mono text-[#0F2A47]">
                        <div>
                          <span className="text-[8px] text-gray-400 block">CARRIER</span>
                          <span className="font-black truncate block">{flight.airline}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-gray-400 block">FLIGHT NO</span>
                          <span className="font-black">{flight.flightNumber}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-gray-400 block">DEP TIME</span>
                          <span className="font-black">{flight.departureTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Passenger stub */}
                    <div className="bg-[#0F2A47]/5 p-3.5 flex justify-between items-center relative overflow-hidden text-[#0F2A47]">
                      {/* Side notch notches decorators */}
                      <div className="absolute -top-2.5 -left-2.5 w-5 h-5 bg-white border-2 border-[#0F2A47] rounded-full" />
                      <div className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-white border-2 border-[#0F2A47] rounded-full" />
                      
                      <div className="min-w-0">
                        <span className="text-[8px] text-gray-400 block font-mono">PASSENGER NAME</span>
                        <span className="font-sans font-black text-xs block truncate leading-none mt-1">{currentUser.name}</span>
                      </div>
                      <div className="text-right flex gap-3 text-xs font-mono">
                        <div>
                          <span className="text-[8px] text-gray-400 block">GATE</span>
                          <span className="font-bold text-[#FF6B4A]">{flight.gate}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-gray-400 block">SEAT</span>
                          <span className="font-bold">14B</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}

            {/* RENDER HOTELS */}
            {rightView === "hotels" && (
              (!trip.hotelBookings || trip.hotelBookings.length === 0) ? (
                <div className="text-center py-20 text-gray-400 font-sans text-xs">
                  <Hotel className="w-10 h-10 stroke-1 mx-auto mb-2 opacity-50 text-[#00A99D]" />
                  No hotel reservations found.<br />Browse the Hotel Suites options to book your stay!
                </div>
              ) : (
                trip.hotelBookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="bg-white border-2 border-[#0F2A47] rounded-2xl overflow-hidden shadow-xs flex flex-col"
                  >
                    {/* Header banner */}
                    <div className="bg-[#0F2A47] text-[#FAF6EF] px-4 py-2.5 flex justify-between items-center">
                      <div>
                        <span className="text-[7px] font-mono tracking-widest text-[#00A99D] uppercase block">CONFIRMED STAY</span>
                        <h5 className="font-sans font-black text-[10px] leading-none uppercase truncate max-w-[180px]">{bk.hotelName}</h5>
                      </div>
                      <div className="flex items-center gap-0.5 text-[#D4AF37]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-mono text-[10px] font-bold text-white">{bk.rating}</span>
                      </div>
                    </div>

                    {/* Checkin checkout cards */}
                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3 border-b border-gray-100 pb-2.5">
                        <div>
                          <span className="text-[8px] text-gray-400 font-mono block">CHECK-IN</span>
                          <span className="font-sans font-black text-xs text-[#0F2A47] block mt-0.5">{bk.checkInDate}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-gray-400 font-mono block">CHECK-OUT</span>
                          <span className="font-sans font-black text-xs text-[#0F2A47] block mt-0.5">{bk.checkOutDate}</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <div>
                          <span className="text-[8px] text-gray-400 font-mono block">ROOM SELECTION</span>
                          <span className="font-bold text-[#0F2A47] block truncate max-w-[160px]">{bk.roomType}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] text-gray-400 font-mono block">NIGHTS BOOKED</span>
                          <span className="font-mono font-black text-[#00A99D] block">{bk.nights} Nights</span>
                        </div>
                      </div>

                      {/* Code bar */}
                      <div className="bg-[#FAF6EF] border border-dashed border-[#0F2A47]/40 p-2 rounded-xl flex justify-between items-center text-[10px] font-mono text-[#0F2A47]">
                        <span className="font-bold flex items-center gap-1">
                          <Key className="w-3.5 h-3.5 text-[#00A99D]" /> VOUCHER #OK-{bk.id.substring(3, 8)}
                        </span>
                        <span className="text-[9px] text-gray-400">{currentUser.name}</span>
                      </div>
                    </div>
                  </div>
                ))
              )
            )}

          </div>

        </div>
      </div>

    </div>
  );
}
