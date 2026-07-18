/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CheckSquare, Square, Plus, Trash2, ShieldAlert, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { PackingItem, Collaborator, Trip } from "../types";

interface PackingViewProps {
  trip: Trip;
  currentUser: Collaborator;
  onUpdateTrip: (updatedTrip: Trip) => void;
}

export default function PackingView({ trip, currentUser, onUpdateTrip }: PackingViewProps) {
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Clothing");
  const [isGroupGear, setIsGroupGear] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const list = trip.packingList;
  const packedCount = list.filter(item => item.isPacked).length;
  const totalCount = list.length;
  const percentPacked = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  // Toggle packing status
  const handleTogglePack = (itemId: string) => {
    const updatedList = list.map(item => {
      if (item.id === itemId) {
        const nextPacked = !item.isPacked;
        return {
          ...item,
          isPacked: nextPacked,
          packedById: nextPacked ? currentUser.id : undefined
        };
      }
      return item;
    });

    const itemObj = list.find(it => it.id === itemId);
    const actionText = itemObj
      ? `${itemObj.isPacked ? "unmarked" : "packed"} '${itemObj.name}'`
      : "updated packing checklist";

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: actionText,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      packingList: updatedList,
      activityLog: [newLog, ...trip.activityLog]
    });
  };

  // Delete item
  const handleDeleteItem = (itemId: string) => {
    const updatedList = list.filter(item => item.id !== itemId);
    onUpdateTrip({
      ...trip,
      packingList: updatedList
    });
  };

  // Add custom item
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: PackingItem = {
      id: "pack-" + Date.now(),
      tripId: trip.id,
      category: isGroupGear ? "Group Gear" : newItemCategory,
      name: newItemName,
      isPacked: false,
      isGroupGear: isGroupGear
    };

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `added packing item '${newItemName}' to ${isGroupGear ? "Group Gear" : newItemCategory}`,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      packingList: [...list, newItem],
      activityLog: [newLog, ...trip.activityLog]
    });

    setNewItemName("");
    setIsGroupGear(false);
  };

  // Trigger auto-generated checklist from weather prediction and destination type
  const handleAutoGenerate = () => {
    setIsGenerating(true);
    
    // Simulate AI loading
    setTimeout(() => {
      let smartItems: PackingItem[] = [];

      if (trip.destination.toLowerCase().includes("iceland")) {
        smartItems = [
          { id: "pack-gen-1", tripId: trip.id, category: "Clothing", name: "Heavy Windproof Hooded Parka", isPacked: false, isGroupGear: false },
          { id: "pack-gen-2", tripId: trip.id, category: "Clothing", name: "Waterproof Rain Pants", isPacked: false, isGroupGear: false },
          { id: "pack-gen-3", tripId: trip.id, category: "Clothing", name: "Fleece or Merino Wool thermal layers", isPacked: false, isGroupGear: false },
          { id: "pack-gen-4", tripId: trip.id, category: "Gear", name: "High-traction waterproof hiking boots", isPacked: false, isGroupGear: false },
          { id: "pack-gen-5", tripId: trip.id, category: "Gear", name: "Headlamp & Spare Battery cells", isPacked: false, isGroupGear: false },
          { id: "pack-gen-6", tripId: trip.id, category: "Documents", name: "Iceland Car Rental Insurance copy", isPacked: false, isGroupGear: false },
          { id: "pack-gen-7", tripId: trip.id, category: "Group Gear", name: "Emergency Road Safety kit & scraper", isPacked: false, isGroupGear: true },
          { id: "pack-gen-8", tripId: trip.id, category: "Group Gear", name: "Gullfoss Route paper map fallback", isPacked: false, isGroupGear: true }
        ];
      } else {
        // Lisbon or other beaches
        smartItems = [
          { id: "pack-gen-1", tripId: trip.id, category: "Clothing", name: "Comfortable breathable linen clothes", isPacked: false, isGroupGear: false },
          { id: "pack-gen-2", tripId: trip.id, category: "Clothing", name: "Light cardigan for coastal breeze", isPacked: false, isGroupGear: false },
          { id: "pack-gen-3", tripId: trip.id, category: "Gear", name: "Polarized Sunglasses (UV Protection)", isPacked: false, isGroupGear: false },
          { id: "pack-gen-4", tripId: trip.id, category: "Gear", name: "Eco-friendly sunscreen (Reef-safe, SPF 50+)", isPacked: false, isGroupGear: false },
          { id: "pack-gen-5", tripId: trip.id, category: "Documents", name: "Schengen Visa or EU Passport copies", isPacked: false, isGroupGear: false },
          { id: "pack-gen-6", tripId: trip.id, category: "Group Gear", name: "Group beach umbrella / shade tent", isPacked: false, isGroupGear: true },
          { id: "pack-gen-7", tripId: trip.id, category: "Group Gear", name: "Universal EU Power Extension adapter", isPacked: false, isGroupGear: true }
        ];
      }

      // Filter out duplicates based on name
      const currentNames = new Set(list.map(i => i.name.toLowerCase()));
      const filteredGenerated = smartItems.filter(i => !currentNames.has(i.name.toLowerCase()));

      const newLog = {
        id: "log-" + Date.now(),
        tripId: trip.id,
        user: "WHERE NEXT AI",
        action: `auto-generated ${filteredGenerated.length} weather-matched packing suggestions`,
        timestamp: new Date().toISOString()
      };

      onUpdateTrip({
        ...trip,
        packingList: [...list, ...filteredGenerated],
        activityLog: [newLog, ...trip.activityLog]
      });

      setIsGenerating(false);
    }, 1200);
  };

  const categories = ["Clothing", "Gear", "Toiletries", "Documents", "Group Gear"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Packing Left: Progress & Auto-Generator */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Progress Tracker */}
        <div className="bg-[#0F2A47] text-[#FAF6EF] rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#FF6B4A]" />
          <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-300 mb-3">Packing Progress</h4>
          
          <div className="flex items-baseline gap-2 mb-2">
            <span className="font-sans font-black text-4xl text-white">{percentPacked}%</span>
            <span className="text-gray-300 text-sm">completed ({packedCount}/{totalCount} items)</span>
          </div>

          <div className="w-full bg-white/20 h-3.5 rounded-full overflow-hidden mt-3 border border-white/10">
            <div
              className="h-full rounded-full transition-all duration-500 bg-[#2FB4A3]"
              style={{ width: `${percentPacked}%` }}
            />
          </div>

          {percentPacked === 100 && totalCount > 0 && (
            <span className="text-[#2FB4A3] text-xs font-bold block mt-3 text-center">
              🎉 Outstanding! You are 100% ready to travel.
            </span>
          )}
        </div>

        {/* AI Auto Generator trigger */}
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47]">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-3 flex items-center gap-2 uppercase tracking-wide">
            <Sparkles className="w-4.5 h-4.5 text-[#FF6B4A]" /> Weather & Travel AI Packing
          </h4>
          <p className="text-xs text-gray-600 mb-4 leading-relaxed">
            Let our AI inspect the weather forecasts and activity types at <strong>{trip.destination}</strong> to inject specialized gear and packing recommendations directly.
          </p>

          <button
            onClick={handleAutoGenerate}
            disabled={isGenerating}
            className="w-full bg-[#0F2A47] hover:bg-[#FF6B4A] disabled:bg-gray-300 text-white text-xs font-bold py-2.5 rounded-xl border-2 border-[#0F2A47] hover:border-[#FF6B4A] disabled:border-gray-300 transition-colors flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4.5 h-4.5 animate-spin" /> Suggesting Weather Gear...
              </>
            ) : (
              <>
                <Sparkles className="w-4.5 h-4.5" /> Auto-Generate Packing List
              </>
            )}
          </button>
        </div>

        {/* Add manual packing item form */}
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47]">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-3 uppercase tracking-wide">
            Add Custom Item
          </h4>

          <form onSubmit={handleAddItem} className="space-y-4">
            <div>
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block mb-1">Item Description</label>
              <input
                type="text"
                required
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="e.g. Swimwear for thermal pool"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none focus:border-[#FF6B4A] transition-all bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block mb-1">Category</label>
                <select
                  disabled={isGroupGear}
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-2 py-2 outline-none bg-white font-sans text-[#0F2A47] disabled:bg-gray-100 disabled:opacity-50"
                >
                  {categories.filter(c => c !== "Group Gear").map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-sans text-gray-700 py-2">
                  <input
                    type="checkbox"
                    checked={isGroupGear}
                    onChange={(e) => setIsGroupGear(e.target.checked)}
                    className="rounded border-[#0F2A47] text-[#FF6B4A] focus:ring-[#FF6B4A]"
                  />
                  <span>Shared Gear</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#FF6B4A] hover:bg-[#0F2A47] text-white text-xs font-bold py-2 rounded-xl border-2 border-[#FF6B4A] hover:border-[#0F2A47] transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </form>
        </div>
      </div>

      {/* Packing Center & Right: Category checklists */}
      <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col h-[520px]">
        <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-4 uppercase tracking-wide">
          Trip Packing Checklist
        </h4>

        <div className="flex-1 overflow-y-auto space-y-5 pr-1">
          {categories.map((cat) => {
            const catItems = list.filter(item => {
              if (cat === "Group Gear") return item.isGroupGear;
              return item.category === cat && !item.isGroupGear;
            });

            return (
              <div key={cat} className="space-y-2">
                {/* Category Header */}
                <div className="flex justify-between items-center border-b pb-1">
                  <span className="font-sans font-extrabold text-xs text-[#0F2A47] uppercase tracking-wider flex items-center gap-1.5">
                    {cat === "Group Gear" && <AlertCircle className="w-3.5 h-3.5 text-[#FF6B4A]" />}
                    {cat} Suggs
                  </span>
                  <span className="font-mono text-[10px] text-gray-500">
                    {catItems.filter(i => i.isPacked).length}/{catItems.length} packed
                  </span>
                </div>

                {/* Items List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {catItems.length === 0 ? (
                    <span className="col-span-2 text-[11px] text-gray-400 italic">No suggestions loaded.</span>
                  ) : (
                    catItems.map((item) => {
                      const packedByCollab = item.packedById
                        ? trip.collaborators.find(c => c.id === item.packedById)
                        : null;

                      return (
                        <div
                          key={item.id}
                          onClick={() => handleTogglePack(item.id)}
                          className={`flex items-start justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                            item.isPacked
                              ? "bg-emerald-50/50 border-emerald-200"
                              : "bg-[#FAF6EF]/40 border-gray-100 hover:border-[#0F2A47]/30"
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            {item.isPacked ? (
                              <CheckSquare className="w-4 h-4 text-[#2FB4A3] mt-0.5 flex-shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                            )}
                            <div className="min-w-0">
                              <span className={`text-xs font-sans block leading-tight ${item.isPacked ? "line-through text-gray-400 font-medium" : "text-[#0F2A47] font-bold"}`}>
                                {item.name}
                              </span>
                              {item.isPacked && packedByCollab && (
                                <span className="text-[9px] text-emerald-600 font-mono mt-0.5 block">
                                  Packed by {packedByCollab.name}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteItem(item.id);
                            }}
                            className="text-gray-400 hover:text-[#FF6B4A] p-0.5 rounded transition-colors self-start ml-1 flex-shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
