/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { MapPin, Navigation, Car, Footprints, Train, Compass } from "lucide-react";
import { ItineraryItem } from "../types";
import { motion } from "motion/react";

interface MapViewProps {
  itinerary: ItineraryItem[];
  activeDay: number;
  onSelectItem?: (id: string) => void;
  selectedItemId?: string | null;
}

// Fixed beautiful coordinate seeds for our preset locations to draw awesome maps
const PRESET_COORDS: Record<string, { x: number; y: number }> = {
  // Iceland
  "keflavík": { x: 15, y: 75 },
  "airport": { x: 15, y: 75 },
  "blue lagoon": { x: 22, y: 82 },
  "reykjavík": { x: 30, y: 60 },
  "hotel": { x: 32, y: 58 },
  "downtown": { x: 31, y: 62 },
  "thingvellir": { x: 45, y: 48 },
  "gullfoss": { x: 55, y: 40 },
  "geysir": { x: 52, y: 44 },
  "seljalandsfoss": { x: 68, y: 72 },
  "skógafoss": { x: 78, y: 78 },
  "reynisfjara": { x: 85, y: 85 },
  "vík": { x: 88, y: 82 },
  // Lisbon
  "lis": { x: 45, y: 25 },
  "lisbon": { x: 50, y: 40 },
  "alfama": { x: 55, y: 45 },
  "bairro alto": { x: 42, y: 48 },
  "sintra": { x: 20, y: 35 },
  "pena palace": { x: 18, y: 38 },
  "cascais": { x: 15, y: 65 }
};

export default function MapView({ itinerary, activeDay, onSelectItem, selectedItemId }: MapViewProps) {
  const [mapType, setMapType] = useState<"day" | "trip">("day");
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  // Filter items that have locations
  const dayItems = itinerary.filter(item => item.dayNumber === activeDay);
  const itemsToRender = mapType === "day" ? dayItems : itinerary;

  // Generate deterministic coordinates for any location string
  const getCoordinates = (locationStr: string, index: number) => {
    const cleanStr = locationStr.toLowerCase();
    for (const key of Object.keys(PRESET_COORDS)) {
      if (cleanStr.includes(key)) {
        return PRESET_COORDS[key];
      }
    }
    // Determinisitc hash fallback so custom AI-generated locations get stable pretty spots on map
    let hash = 0;
    for (let i = 0; i < locationStr.length; i++) {
      hash = locationStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const x = 25 + Math.abs((hash % 50)) + (index * 4) % 20;
    const y = 25 + Math.abs(((hash >> 3) % 50)) + (index * 4) % 20;
    return { x, y };
  };

  const mapPins = itemsToRender
    .map((item, idx) => {
      const coords = getCoordinates(item.location, idx);
      return {
        id: item.id,
        title: item.title,
        location: item.location,
        category: item.category,
        dayNumber: item.dayNumber,
        startTime: item.startTime,
        x: coords.x,
        y: coords.y,
        travelTimeToNext: item.travelTimeToNext,
        travelModeToNext: item.travelModeToNext
      };
    })
    .sort((a, b) => {
      if (a.dayNumber !== b.dayNumber) return a.dayNumber - b.dayNumber;
      return a.startTime.localeCompare(b.startTime);
    });

  return (
    <div className="bg-[#FAF6EF] rounded-2xl border-2 border-[#0F2A47] overflow-hidden flex flex-col h-[520px] shadow-[4px_4px_0px_0px_#0F2A47]">
      {/* Map Header Controls */}
      <div className="bg-[#0F2A47] text-[#FAF6EF] px-4 py-3 flex items-center justify-between border-b-2 border-[#0F2A47]">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#FF6B4A] animate-spin-slow" />
          <span className="font-sans font-bold tracking-tight text-sm uppercase">Interactive Route Map</span>
        </div>
        <div className="flex bg-[#0F2A47] rounded-lg border border-[#FAF6EF]/30 p-0.5 text-xs">
          <button
            onClick={() => setMapType("day")}
            className={`px-3 py-1 rounded-md transition-all font-medium ${
              mapType === "day"
                ? "bg-[#FF6B4A] text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Day {activeDay} Route
          </button>
          <button
            onClick={() => setMapType("trip")}
            className={`px-3 py-1 rounded-md transition-all font-medium ${
              mapType === "trip"
                ? "bg-[#FF6B4A] text-white"
                : "text-gray-300 hover:text-white"
            }`}
          >
            Full Trip Overview
          </button>
        </div>
      </div>

      {/* Vector Stage / Grid Map */}
      <div className="relative flex-1 bg-sky-50 overflow-hidden select-none">
        {/* Ambient Map Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.06]" 
          style={{ 
            backgroundImage: "radial-gradient(#0F2A47 1.5px, transparent 1.5px)", 
            backgroundSize: "24px 24px" 
          }} 
        />
        
        {/* Compass Rose decoration */}
        <div className="absolute right-4 bottom-4 opacity-20 pointer-events-none flex flex-col items-center">
          <div className="w-16 h-16 border-2 border-dashed border-[#0F2A47] rounded-full flex items-center justify-center">
            <Navigation className="w-8 h-8 text-[#0F2A47] transform -rotate-45" />
          </div>
          <span className="text-[10px] font-mono mt-1 font-semibold text-[#0F2A47]">N 64.1265°</span>
        </div>

        {/* Route Lines connecting stops */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B4A" />
              <stop offset="100%" stopColor="#2FB4A3" />
            </linearGradient>
            <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 2 L 10 5 L 0 8 z" fill="#0F2A47" />
            </marker>
          </defs>

          {/* Dotted path representing route */}
          {mapPins.length > 1 && (
            <motion.path
              key={`${mapType}-${activeDay}`}
              d={mapPins.reduce((acc, pin, idx) => {
                const prefix = idx === 0 ? "M" : "L";
                return `${acc} ${prefix} ${pin.x}% ${pin.y}%`;
              }, "")}
              fill="none"
              stroke="#0F2A47"
              strokeWidth="2.5"
              strokeDasharray="6,4"
              initial={{ strokeDashoffset: 100 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
            />
          )}

          {/* Connected route vectors */}
          {mapPins.map((pin, idx) => {
            if (idx === mapPins.length - 1) return null;
            const nextPin = mapPins[idx + 1];
            // Highlight active route segment
            const isSegmentSelected = selectedItemId === pin.id || selectedItemId === nextPin.id;

            return (
              <g key={`seg-${pin.id}`}>
                {/* Simulated transit route indicators */}
                <circle 
                  cx={`${(pin.x + nextPin.x) / 2}%`} 
                  cy={`${(pin.y + nextPin.y) / 2}%`} 
                  r="14" 
                  fill="#FAF6EF" 
                  stroke="#0F2A47" 
                  strokeWidth="1.5"
                  className="shadow-sm"
                />
              </g>
            );
          })}
        </svg>

        {/* Mode of travel icons resting on the center of lines */}
        {mapPins.map((pin, idx) => {
          if (idx === mapPins.length - 1) return null;
          const nextPin = mapPins[idx + 1];
          const midX = (pin.x + nextPin.x) / 2;
          const midY = (pin.y + nextPin.y) / 2;

          const renderModeIcon = () => {
            switch (pin.travelModeToNext) {
              case "walking":
                return <Footprints className="w-3.5 h-3.5 text-[#2FB4A3]" />;
              case "transit":
                return <Train className="w-3.5 h-3.5 text-blue-600" />;
              default:
                return <Car className="w-3.5 h-3.5 text-[#FF6B4A]" />;
            }
          };

          return (
            <div
              key={`icon-${pin.id}`}
              style={{ left: `${midX}%`, top: `${midY}%` }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto z-10 cursor-pointer"
              title={`${pin.travelTimeToNext || "Estimated travel route"}`}
            >
              <div className="bg-white p-1 rounded-full border border-gray-300 shadow-xs hover:scale-125 transition-transform">
                {renderModeIcon()}
              </div>
            </div>
          );
        })}

        {/* Location Markers */}
        {mapPins.map((pin, idx) => {
          const isSelected = selectedItemId === pin.id;
          const isHovered = hoveredPin === pin.id;
          const isCurrentDay = pin.dayNumber === activeDay;

          // Color coded pins by category
          const getMarkerStyles = () => {
            if (isSelected) return "bg-[#FF6B4A] text-white border-2 border-[#0F2A47] scale-125 z-30";
            if (!isCurrentDay) return "bg-gray-400 text-white border border-gray-600 opacity-60 scale-90 z-10";
            
            switch (pin.category) {
              case "food": return "bg-[#2FB4A3] text-white border-2 border-[#0F2A47] z-20";
              case "lodging": return "bg-amber-500 text-white border-2 border-[#0F2A47] z-20";
              case "transport": return "bg-blue-500 text-white border-2 border-[#0F2A47] z-20";
              case "activity": return "bg-[#FF6B4A] text-white border-2 border-[#0F2A47] z-20";
              default: return "bg-[#0F2A47] text-white border-2 border-[#0F2A47] z-20";
            }
          };

          return (
            <div
              key={pin.id}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300"
              onClick={() => onSelectItem?.(pin.id)}
              onMouseEnter={() => setHoveredPin(pin.id)}
              onMouseLeave={() => setHoveredPin(null)}
            >
              {/* Pulse circle for selected pin */}
              {isSelected && (
                <div className="absolute inset-0 bg-[#FF6B4A] rounded-full scale-175 opacity-30 animate-ping" />
              )}
              
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs shadow-md ${getMarkerStyles()}`}>
                {idx + 1}
              </div>

              {/* Pin Tooltip label */}
              {(isHovered || isSelected) && (
                <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-[#0F2A47] text-[#FAF6EF] text-xs font-medium px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-lg pointer-events-none z-40 border border-[#FAF6EF]/20 flex flex-col gap-0.5 items-center">
                  <span className="font-sans font-semibold text-white">{pin.title}</span>
                  <span className="text-[10px] text-gray-300">{pin.location}</span>
                  {pin.travelTimeToNext && (
                    <span className="text-[9px] text-[#2FB4A3] flex items-center gap-1 mt-1">
                      <Car className="w-3 h-3" /> Next: {pin.travelTimeToNext}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Map Footer status */}
      <div className="bg-[#FAF6EF] px-4 py-2 border-t-2 border-[#0F2A47] text-[11px] font-mono text-gray-500 flex justify-between items-center">
        <span>Plotting {mapPins.length} coordinates</span>
        <div className="flex gap-3">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#FF6B4A]" /> Activities</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#2FB4A3]" /> Food</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Stays</span>
        </div>
      </div>
    </div>
  );
}
