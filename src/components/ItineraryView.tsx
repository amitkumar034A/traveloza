/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Plus, Trash2, Clock, MapPin, AlertTriangle, ArrowUp, ArrowDown, ArrowRight, Edit3, Link, Check, Car, Footprints, Train } from "lucide-react";
import { ItineraryItem, ActivityCategory, Collaborator, Trip } from "../types";

interface ItineraryViewProps {
  trip: Trip;
  currentUser: Collaborator;
  activeDay: number;
  onUpdateTrip: (updatedTrip: Trip) => void;
  selectedItemId: string | null;
  onSelectItem: (id: string | null) => void;
}

export default function ItineraryView({
  trip,
  currentUser,
  activeDay,
  onUpdateTrip,
  selectedItemId,
  onSelectItem
}: ItineraryViewProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("activity");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:30");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [costEstimate, setCostEstimate] = useState("0");
  const [linksText, setLinksText] = useState("");
  const [travelTimeToNext, setTravelTimeToNext] = useState("");
  const [travelModeToNext, setTravelModeToNext] = useState<"walking" | "driving" | "transit">("driving");

  const items = trip.itinerary;
  const dayItems = items
    .filter(item => item.dayNumber === activeDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Determine total number of days
  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);
  const totalDays = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1);

  // Auto-detect scheduling conflicts/overlaps
  const detectConflicts = (): { itemId: string; message: string; severity: "conflict" | "warning" }[] => {
    const conflicts: { itemId: string; message: string; severity: "conflict" | "warning" }[] = [];

    // Check overlaps within dayItems
    for (let i = 0; i < dayItems.length; i++) {
      const current = dayItems[i];
      
      // 1. Overlap Conflict check
      for (let j = i + 1; j < dayItems.length; j++) {
        const next = dayItems[j];
        if (current.endTime > next.startTime) {
          conflicts.push({
            itemId: next.id,
            message: `Time Conflict: This stop overlaps with '${current.title}' (ends at ${current.endTime})!`,
            severity: "conflict"
          });
        }
      }

      // 2. Unrealistic Travel Time warning check
      if (i < dayItems.length - 1) {
        const next = dayItems[i + 1];
        
        // Simple mock calculations to detect unrealistic travel between distinct locations
        if (current.location !== next.location) {
          const timeDiffMins = (parseInt(next.startTime.split(":")[0]) * 60 + parseInt(next.startTime.split(":")[1])) -
                             (parseInt(current.endTime.split(":")[0]) * 60 + parseInt(current.endTime.split(":")[1]));
          
          if (timeDiffMins > 0 && timeDiffMins < 15 && !current.travelTimeToNext) {
            conflicts.push({
              itemId: next.id,
              message: `Tight Schedule: Only ${timeDiffMins} mins travel buffer to reach '${next.location}'!`,
              severity: "warning"
            });
          }
        }
      }
    }

    return conflicts;
  };

  const activeConflicts = detectConflicts();

  // Save/Update activity stop
  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) return;

    if (editingItem) {
      // Edit
      const updatedList = items.map(it => {
        if (it.id === editingItem.id) {
          return {
            ...it,
            title,
            category,
            startTime,
            endTime,
            location,
            notes,
            costEstimate: parseFloat(costEstimate) || 0,
            links: linksText ? linksText.split(",").map(l => l.trim()) : [],
            travelTimeToNext: travelTimeToNext || undefined,
            travelModeToNext
          };
        }
        return it;
      });

      const newLog = {
        id: "log-" + Date.now(),
        tripId: trip.id,
        user: currentUser.name,
        action: `updated stop details for '${title}'`,
        timestamp: new Date().toISOString()
      };

      onUpdateTrip({
        ...trip,
        itinerary: updatedList,
        activityLog: [newLog, ...trip.activityLog]
      });

      setEditingItem(null);
    } else {
      // Add new
      const newItem: ItineraryItem = {
        id: "item-" + Date.now(),
        tripId: trip.id,
        dayNumber: activeDay,
        title,
        category,
        startTime,
        endTime,
        location,
        notes,
        costEstimate: parseFloat(costEstimate) || 0,
        links: linksText ? linksText.split(",").map(l => l.trim()) : [],
        travelTimeToNext: travelTimeToNext || undefined,
        travelModeToNext
      };

      const newLog = {
        id: "log-" + Date.now(),
        tripId: trip.id,
        user: currentUser.name,
        action: `added new stop '${title}' to Day ${activeDay}`,
        timestamp: new Date().toISOString()
      };

      onUpdateTrip({
        ...trip,
        itinerary: [...items, newItem],
        activityLog: [newLog, ...trip.activityLog]
      });

      setIsAdding(false);
    }

    // Reset Form
    setTitle("");
    setCategory("activity");
    setStartTime("10:00");
    setEndTime("11:30");
    setLocation("");
    setNotes("");
    setCostEstimate("0");
    setLinksText("");
    setTravelTimeToNext("");
    setTravelModeToNext("driving");
  };

  // Launch edit mode
  const startEditMode = (item: ItineraryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(item);
    setTitle(item.title);
    setCategory(item.category);
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setLocation(item.location);
    setNotes(item.notes || "");
    setCostEstimate(item.costEstimate.toString());
    setLinksText(item.links ? item.links.join(", ") : "");
    setTravelTimeToNext(item.travelTimeToNext || "");
    setTravelModeToNext(item.travelModeToNext || "driving");
    setIsAdding(true);
  };

  // Delete activity stop
  const handleDeleteItem = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const deleted = items.find(it => it.id === itemId);
    const updatedList = items.filter(it => it.id !== itemId);
    
    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `deleted stop '${deleted?.title || "an activity"}' from Day ${activeDay}`,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      itinerary: updatedList,
      activityLog: [newLog, ...trip.activityLog]
    });

    if (selectedItemId === itemId) onSelectItem(null);
  };

  // Shift Day destination of item
  const handleMoveDay = (item: ItineraryItem, nextDay: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (nextDay < 1 || nextDay > totalDays) return;

    const updatedList = items.map(it => {
      if (it.id === item.id) {
        return { ...it, dayNumber: nextDay };
      }
      return it;
    });

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `moved '${item.title}' from Day ${activeDay} to Day ${nextDay}`,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      itinerary: updatedList,
      activityLog: [newLog, ...trip.activityLog]
    });
  };

  // Get icons matching category
  const getCatBadgeStyles = (cat: ActivityCategory) => {
    switch (cat) {
      case "food": return "bg-[#2FB4A3] text-white";
      case "lodging": return "bg-amber-500 text-white";
      case "transport": return "bg-blue-500 text-white";
      case "activity": return "bg-[#FF6B4A] text-white";
      default: return "bg-[#0F2A47] text-white";
    }
  };

  return (
    <div className="space-y-4">
      {/* Itinerary Header & Control bar */}
      <div className="flex justify-between items-center bg-[#FAF6EF]/70 p-3 rounded-xl border border-gray-100">
        <span className="font-sans font-black text-xs uppercase tracking-wider text-gray-500">
          Day {activeDay} Itinerary stops ({dayItems.length})
        </span>
        {currentUser.role !== "viewer" && (
          <button
            onClick={() => {
              setEditingItem(null);
              setIsAdding(!isAdding);
            }}
            className="bg-[#0F2A47] hover:bg-[#FF6B4A] text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-[#0F2A47] hover:border-[#FF6B4A] transition-colors flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Day Stop
          </button>
        )}
      </div>

      {/* Add/Edit Modal Form Inline */}
      {isAdding && (
        <form onSubmit={handleSaveItem} className="bg-[#FAF6EF] border-2 border-[#0F2A47] rounded-2xl p-5 shadow-[4px_4px_0px_0px_#0F2A47] space-y-4 text-xs font-sans">
          <div className="border-b pb-2">
            <h4 className="font-sans font-black text-sm text-[#0F2A47] uppercase">
              {editingItem ? `Edit Stop: ${editingItem.title}` : `Add New Day ${activeDay} Stop`}
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Activity Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Guided Kayak on Glacier Lake"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Category Type</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-2.5 py-2 bg-white text-[#0F2A47]"
              >
                <option value="sightseeing">👀 Sightseeing</option>
                <option value="food">🍜 Food & Dining</option>
                <option value="activity">🧗 Outdoor Activity</option>
                <option value="lodging">🏨 Lodging & Stays</option>
                <option value="transport">🚗 Transit / Driving</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Start Time */}
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Start Time</label>
              <input
                type="text"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="09:00"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
              />
            </div>

            {/* End Time */}
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">End Time</label>
              <input
                type="text"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="11:30"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
              />
            </div>

            {/* Cost Estimate */}
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Estimated Cost ($)</label>
              <input
                type="number"
                value={costEstimate}
                onChange={(e) => setCostEstimate(e.target.value)}
                placeholder="0"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-1">
            <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Specific Location</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Jökulsárlón, Iceland"
              className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
            />
          </div>

          {/* Travel details to next stop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t pt-3 border-dashed border-gray-300">
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Travel Duration to Next Stop</label>
              <input
                type="text"
                value={travelTimeToNext}
                onChange={(e) => setTravelTimeToNext(e.target.value)}
                placeholder="e.g. 45 mins drive or 15 mins walk"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Next Travel Mode</label>
              <div className="flex border-2 border-[#0F2A47] rounded-xl overflow-hidden text-xs bg-white">
                {(["driving", "walking", "transit"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTravelModeToNext(mode)}
                    className={`flex-1 py-2 font-bold transition-all capitalize ${
                      travelModeToNext === mode
                        ? "bg-[#0F2A47] text-white"
                        : "text-gray-500"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes & Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Notes & Advice</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Bring dry clothes. Wear warm layer."
                rows={3}
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">External URLs / Links (Comma separated)</label>
              <textarea
                value={linksText}
                onChange={(e) => setLinksText(e.target.value)}
                placeholder="e.g. https://www.bluelagoon.com"
                rows={3}
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-mono"
              />
            </div>
          </div>

          {/* Save buttons */}
          <div className="flex gap-2 justify-end border-t pt-3">
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingItem(null);
              }}
              className="bg-white border-2 border-[#0F2A47] px-4 py-2 rounded-xl font-bold hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#FF6B4A] border-2 border-[#FF6B4A] text-white px-5 py-2 rounded-xl font-bold hover:bg-[#0F2A47] hover:border-[#0F2A47] transition-colors flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Save Stop
            </button>
          </div>
        </form>
      )}

      {/* Itinerary Stops List */}
      <div className="space-y-4">
        {dayItems.length === 0 ? (
          <div className="text-center py-20 bg-white border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-sans text-sm">
            🏖️ This day is completely free! Tap 'Add Day Stop' or let AI draft recommendations on the next tab.
          </div>
        ) : (
          dayItems.map((item, idx) => {
            const isSelected = selectedItemId === item.id;
            const conflict = activeConflicts.find(c => c.itemId === item.id);

            return (
              <div
                key={item.id}
                onClick={() => onSelectItem(isSelected ? null : item.id)}
                className={`border-2 rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer bg-white group ${
                  isSelected
                    ? "border-[#FF6B4A] shadow-[4px_4px_0px_0px_#FF6B4A]"
                    : "border-[#0F2A47] hover:shadow-[4px_4px_0px_0px_#0F2A47]"
                }`}
              >
                {/* Visual Header line for selected state */}
                <div className={`h-1.5 w-full ${isSelected ? "bg-[#FF6B4A]" : "bg-[#0F2A47]"}`} />

                <div className="p-4.5">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                    {/* Time & Title */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="flex flex-col items-center justify-center bg-[#FAF6EF] border border-[#0F2A47]/10 w-16 py-1.5 rounded-xl text-center flex-shrink-0">
                        <Clock className="w-3.5 h-3.5 text-[#0F2A47] mb-1" />
                        <span className="font-mono font-black text-xs text-[#0F2A47]">{item.startTime}</span>
                      </div>
                      
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`font-mono text-[9px] font-bold uppercase px-2 py-0.5 rounded-md ${getCatBadgeStyles(item.category)}`}>
                            {item.category}
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono">Stop #{idx + 1}</span>
                        </div>
                        
                        <h4 className="font-sans font-black text-base text-[#0F2A47] leading-tight mb-1 truncate">
                          {item.title}
                        </h4>
                        
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6B4A]" /> {item.location}
                        </span>
                      </div>
                    </div>

                    {/* Actions and move controls */}
                    <div className="flex items-center gap-1.5 self-start sm:self-center ml-auto">
                      {currentUser.role !== "viewer" && (
                        <>
                          {/* Swap Day indicators */}
                          <button
                            disabled={activeDay === 1}
                            onClick={(e) => handleMoveDay(item, activeDay - 1, e)}
                            className="p-1.5 rounded-lg border border-gray-200 hover:border-[#0F2A47] text-gray-400 hover:text-[#0F2A47] disabled:opacity-30 disabled:pointer-events-none transition-colors"
                            title="Move to Previous Day"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={activeDay === totalDays}
                            onClick={(e) => handleMoveDay(item, activeDay + 1, e)}
                            className="p-1.5 rounded-lg border border-gray-200 hover:border-[#0F2A47] text-gray-400 hover:text-[#0F2A47] disabled:opacity-30 disabled:pointer-events-none transition-colors"
                            title="Move to Next Day"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          
                          {/* Edit stop details */}
                          <button
                            onClick={(e) => startEditMode(item, e)}
                            className="p-1.5 rounded-lg border border-gray-200 hover:border-[#0F2A47] text-gray-500 hover:text-[#0F2A47] transition-colors ml-1"
                            title="Edit details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={(e) => handleDeleteItem(item.id, e)}
                            className="p-1.5 rounded-lg border border-gray-200 hover:border-red-500 text-gray-400 hover:text-red-500 transition-colors"
                            title="Delete stop"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Conflict indicators / alerts */}
                  {conflict && (
                    <div className={`mt-3 px-3 py-2.5 rounded-xl border-l-4 text-xs font-sans flex items-start gap-2 ${
                      conflict.severity === "conflict"
                        ? "bg-red-50 border-red-500 text-red-800"
                        : "bg-amber-50 border-amber-500 text-amber-800"
                    }`}>
                      <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                      <span>{conflict.message}</span>
                    </div>
                  )}

                  {/* Expanded detail logs when selected */}
                  {isSelected && (
                    <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-600 space-y-3 font-sans animate-fade-in">
                      {item.notes && (
                        <div>
                          <span className="font-bold text-[#0F2A47] block mb-0.5">Notes & Reminders:</span>
                          <p className="leading-relaxed text-gray-700 bg-[#FAF6EF]/50 p-3 rounded-xl border border-gray-200/50">{item.notes}</p>
                        </div>
                      )}

                      <div className="flex gap-4 flex-wrap text-xs">
                        {item.costEstimate > 0 && (
                          <div>
                            <span className="font-bold text-[#0F2A47]">Estimated Cost:</span>
                            <span className="font-mono text-[#FF6B4A] ml-1.5 font-bold">${item.costEstimate}</span>
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-[#0F2A47]">Expected Time range:</span>
                          <span className="font-mono ml-1.5">{item.startTime} - {item.endTime}</span>
                        </div>
                      </div>

                      {/* Travel info to next stop */}
                      {item.travelTimeToNext && (
                        <div className="bg-[#FAF6EF]/80 p-2.5 rounded-xl border border-dashed border-[#0F2A47]/10 flex items-center gap-2 text-gray-700">
                          {item.travelModeToNext === "walking" ? (
                            <Footprints className="w-4 h-4 text-[#2FB4A3]" />
                          ) : item.travelModeToNext === "transit" ? (
                            <Train className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Car className="w-4 h-4 text-[#FF6B4A]" />
                          )}
                          <span className="font-bold">Next Transit:</span>
                          <span>{item.travelTimeToNext} ({item.travelModeToNext || "driving"})</span>
                        </div>
                      )}

                      {/* Attached Links */}
                      {item.links && item.links.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[#0F2A47]">Attached Links:</span>
                          {item.links.map((link, lIdx) => (
                            <a
                              key={lIdx}
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[#FF6B4A] hover:underline hover:text-[#0F2A47] font-mono text-[11px]"
                            >
                              <Link className="w-3 h-3" /> Booking Link
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
