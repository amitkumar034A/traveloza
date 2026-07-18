/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Share2, Copy, Download, Heart, MessageCircle, RefreshCw, Star, Users, ExternalLink, Globe } from "lucide-react";
import { Trip, Collaborator } from "../types";

interface SocialViewProps {
  trip: Trip;
  currentUser: Collaborator;
  onCloneTrip: (clonedTripData: any) => void;
}

const PUBLIC_TRIPS_GALLERY = [
  {
    id: "public-sakura",
    name: "Sakura Blossom & Kyoto Temples",
    destination: "Kyoto & Tokyo, Japan",
    days: 7,
    likes: 428,
    clonedCount: 94,
    creator: "Yuki Tanaka",
    creatorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100",
    coverImage: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800",
    budget: { total: 4200, categories: { lodging: 1500, food: 1200, activities: 1000, transport: 500 } },
    itinerary: [
      { dayNumber: 1, title: "Arrive at Tokyo Haneda & Shinkansen to Kyoto", category: "transport", startTime: "10:00", endTime: "14:00", location: "Haneda Airport, Tokyo", notes: "Exchange JR Pass at airport.", costEstimate: 140 },
      { dayNumber: 1, title: "Geisha District Walk & Traditional Kaiseki Dinner", category: "food", startTime: "18:00", endTime: "21:00", location: "Gion Quarter, Kyoto", notes: "Dress in summer yukata.", costEstimate: 120 },
      { dayNumber: 2, title: "Fushimi Inari Torii Gate Hike at Sunrise", category: "sightseeing", startTime: "06:00", endTime: "09:00", location: "Fushimi Inari Shrine, Kyoto", notes: "Climb up to Mt. Inari summit for morning light.", costEstimate: 0 }
    ]
  },
  {
    id: "public-amalfi",
    name: "Amalfi Coast Dream Drive",
    destination: "Positano, Capri & Ravello, Italy",
    days: 5,
    likes: 312,
    clonedCount: 61,
    creator: "Marco Rossi",
    creatorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    coverImage: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800",
    budget: { total: 3100, categories: { lodging: 1400, food: 900, activities: 500, transport: 300 } },
    itinerary: [
      { dayNumber: 1, title: "Pick up retro scooter & check into hotel", category: "lodging", startTime: "12:00", endTime: "14:00", location: "Positano Cliffs, Italy", notes: "Charming seaside cliff side lodge.", costEstimate: 280 },
      { dayNumber: 1, title: "Private Boat Ride into Emerald Grotto", category: "activity", startTime: "15:00", endTime: "17:30", location: "Conca dei Marini", notes: "Watch light bounce off crystal green caverns.", costEstimate: 80 }
    ]
  },
  {
    id: "public-patagonia",
    name: "Patagonia Wild Glaciers Hike",
    destination: "El Chaltén & Torres del Paine, Chile",
    days: 8,
    likes: 581,
    clonedCount: 112,
    creator: "Elena Rostova",
    creatorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
    coverImage: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?w=800",
    budget: { total: 5800, categories: { lodging: 2200, food: 1000, activities: 1800, transport: 800 } },
    itinerary: [
      { dayNumber: 1, title: "Trek to Laguna de los Tres viewpoint", category: "activity", startTime: "07:30", endTime: "17:00", location: "Mount Fitz Roy trailhead", notes: "Very steep on last kilometer! Keep trekking poles close.", costEstimate: 0 }
    ]
  }
];

export default function SocialView({ trip, currentUser, onCloneTrip }: SocialViewProps) {
  const [copyStatus, setCopyStatus] = useState(false);
  const [invitedEmail, setInvitedEmail] = useState("");
  const [inviteStatus, setInviteStatus] = useState("");
  const [permissionType, setPermissionType] = useState<"viewer" | "editor">("editor");

  const [clonedSuccessMsg, setClonedSuccessMsg] = useState("");

  const shareableUrl = `${window.location.origin}/trip/${trip.id}?invite=true`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopyStatus(true);
    setTimeout(() => setCopyStatus(false), 2000);
  };

  const handleInviteUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitedEmail.trim()) return;

    // Simulate inviting collaborator
    setInviteStatus("sending");
    setTimeout(() => {
      setInviteStatus("invited");
      setInvitedEmail("");
      setTimeout(() => setInviteStatus(""), 3000);
    }, 1000);
  };

  const handleClonePublicTrip = (pubTrip: any) => {
    // Structure a clean cloned personal trip based on the public one
    const newClonedTrip = {
      ...pubTrip,
      id: "trip-cloned-" + Date.now(),
      name: `Clone: ${pubTrip.name}`,
      status: "draft",
      collaborators: [
        { id: "collab-1", name: `${currentUser.name} (You)`, email: currentUser.email, avatar: currentUser.avatar, role: "owner", status: "online" }
      ],
      expenses: [],
      packingList: [
        { id: "pack-clone-1", tripId: "trip-cloned-" + Date.now(), category: "Essentials", name: "Passports & Tickets", isPacked: false, isGroupGear: false }
      ],
      flights: [],
      comments: [],
      activityLog: [
        { id: "log-clone-1", tripId: "trip-cloned-" + Date.now(), user: currentUser.name, action: `cloned the trip blueprint '${pubTrip.name}' into personal dashboard`, timestamp: new Date().toISOString() }
      ]
    };

    onCloneTrip(newClonedTrip);
    setClonedSuccessMsg(`Successfully cloned '${pubTrip.name}' into your active trips dashboard! Check the top trip selector.`);
    setTimeout(() => setClonedSuccessMsg(""), 5000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Social Left: Share Links & Invites */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Share Generator */}
        <div className="bg-[#0F2A47] text-[#FAF6EF] rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#FF6B4A]" />
          
          <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-300 mb-2 flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-[#FF6B4A]" /> Share & Collaborate
          </h4>
          <p className="text-xs text-gray-200 leading-relaxed mb-4">
            Generate and copy secure collaborative invites. Anyone with this link can co-plan this itinerary with you!
          </p>

          <div className="space-y-3 font-sans text-xs">
            <div className="flex bg-white/10 rounded-xl p-2 border border-white/15 items-center gap-2">
              <span className="flex-1 truncate font-mono text-[11px] text-gray-300">{shareableUrl}</span>
              <button
                onClick={handleCopyLink}
                className="bg-[#FF6B4A] hover:bg-white text-white hover:text-[#0F2A47] p-1.5 rounded-lg transition-colors flex items-center justify-center font-bold"
                title="Copy Link"
              >
                {copyStatus ? "Copied!" : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
              <span className="flex items-center gap-1"><Globe className="w-3 h-3 text-[#2FB4A3]" /> HTTPS Link Active</span>
              <span>AES-256 Encrypted</span>
            </div>
          </div>
        </div>

        {/* Invite by Email */}
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47]">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-3 uppercase tracking-wide">
            Invite by Email
          </h4>

          <form onSubmit={handleInviteUser} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Co-traveler Email</label>
              <input
                type="email"
                required
                value={invitedEmail}
                onChange={(e) => setInvitedEmail(e.target.value)}
                placeholder="e.g. sam@wherenext.com"
                className="w-full border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none focus:border-[#FF6B4A] transition-all bg-white text-gray-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-sans font-bold text-[#0F2A47] uppercase block">Assigned Permissions</label>
              <select
                value={permissionType}
                onChange={(e) => setPermissionType(e.target.value as any)}
                className="w-full border-2 border-[#0F2A47] rounded-xl px-2 py-1.5 outline-none bg-white font-sans text-[#0F2A47]"
              >
                <option value="editor">Editor (Can edit stops, comments, budget)</option>
                <option value="viewer">Viewer (Can only read, chat, check checklist)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={inviteStatus === "sending"}
              className="w-full bg-[#0F2A47] hover:bg-[#FF6B4A] text-white text-xs font-bold py-2 rounded-xl transition-colors border-2 border-[#0F2A47] hover:border-[#FF6B4A] flex items-center justify-center gap-1.5"
            >
              {inviteStatus === "sending" ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Dispatching invitation...
                </>
              ) : inviteStatus === "invited" ? (
                "✈️ Invitation Dispatch Complete!"
              ) : (
                "Send Invitation Invite"
              )}
            </button>
          </form>
        </div>

        {/* Print / Export Mockup */}
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47]">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-3 uppercase tracking-wide">
            Print & Export Offline
          </h4>
          <p className="text-xs text-gray-500 mb-4 leading-relaxed">
            Download your full travel itinerary, flight bookings, and packing checklists as a high-density, print-ready PDF for seamless offline reference.
          </p>

          <button
            onClick={() => window.print()}
            className="w-full bg-white border-2 border-[#0F2A47] hover:bg-[#0F2A47] text-[#0F2A47] hover:text-white text-xs font-bold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Download PDF/Image Reference
          </button>
        </div>
      </div>

      {/* Social Right: Public trip blueprints explorer */}
      <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col h-[520px]">
        
        {/* Header */}
        <div className="border-b pb-2 mb-4">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] uppercase tracking-wide flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#2FB4A3]" /> Discover Public Trip Blueprints
          </h4>
          <p className="text-xs text-gray-500">
            Browse outstanding trips logged by other community globetrotters. Clone them instantly to customize day-by-day!
          </p>
        </div>

        {/* Cloned message banner */}
        {clonedSuccessMsg && (
          <div className="bg-[#FAF6EF] border-2 border-[#2FB4A3] text-[#0F2A47] text-xs px-4 py-2.5 rounded-xl mb-4 font-sans font-bold animate-pulse">
            ✨ {clonedSuccessMsg}
          </div>
        )}

        {/* Gallery list */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {PUBLIC_TRIPS_GALLERY.map((pub) => (
            <div
              key={pub.id}
              className="bg-[#FAF6EF]/50 rounded-2xl border border-gray-100 p-4 hover:border-[#0F2A47] hover:bg-[#FAF6EF]/80 transition-all flex flex-col sm:flex-row gap-4 group"
            >
              {/* Cover visual */}
              <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0">
                <img
                  src={pub.coverImage}
                  alt={pub.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Information */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h5 className="font-sans font-black text-sm text-[#0F2A47] truncate">{pub.name}</h5>
                    <span className="font-mono text-[10px] text-gray-400 whitespace-nowrap ml-2">
                      {pub.days} Days • Creator: {pub.creator}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 truncate mb-2">Destination: {pub.destination}</p>
                </div>

                <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-200/50">
                  <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> {pub.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#2FB4A3]" /> {pub.clonedCount} Clones
                    </span>
                  </div>

                  <button
                    onClick={() => handleClonePublicTrip(pub)}
                    className="bg-[#0F2A47] hover:bg-[#FF6B4A] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                  >
                    Clone Itinerary <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
