/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, MessageSquare, Compass, Send, HelpCircle, Check, Loader2, ArrowRight } from "lucide-react";
import { UserPreferences, Trip, Collaborator } from "../types";

interface AIRecommendationsProps {
  trip: Trip;
  onUpdateTrip: (updatedTrip: Trip) => void;
  currentUser: Collaborator;
}

export default function AIRecommendations({ trip, onUpdateTrip, currentUser }: AIRecommendationsProps) {
  const [activeTab, setActiveTab] = useState<"assistant" | "advisor" | "quiz">("assistant");
  
  // Quiz states
  const [interests, setInterests] = useState<string[]>(trip.preferences?.interests || ["nature"]);
  const [budgetLevel, setBudgetLevel] = useState<'budget' | 'moderate' | 'luxury'>(trip.preferences?.budgetLevel || "moderate");
  const [pace, setPace] = useState<'relaxed' | 'moderate' | 'fast'>(trip.preferences?.pace || "moderate");
  const [saveStatus, setSaveStatus] = useState(false);

  // Discovery / suggestions states
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [customSuggestions, setCustomSuggestions] = useState<any[]>([]);

  // Chatbot assistant states
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'assistant'; content: string }[]>([
    { sender: 'assistant', content: `Hey! I'm your **WHERE NEXT AI**. Ready to prep for **${trip.destination}**! Ask me anything about packing gear, hidden cafes, or local transit hubs.` }
  ]);
  const [userInput, setUserInput] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-generator states
  const [generatingItinerary, setGeneratingItinerary] = useState(false);
  const [genStatusText, setGenStatusText] = useState("");

  // Scroll chatbot to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Interests list
  const INTERESTS_OPTIONS = [
    { id: "nature", label: "🌳 Nature & Landscapes" },
    { id: "food", label: "🍜 Culinary & Foodie Tours" },
    { id: "nightlife", label: "🍹 Nightlife & Bars" },
    { id: "culture", label: "🏰 Culture & History" },
    { id: "adventure", label: "🧗 Extreme Adventures" },
    { id: "shopping", label: "🛍️ Shopping & Boutiques" },
    { id: "relaxation", label: "🛀 Spas & Relaxation" }
  ];

  // Toggle interest
  const handleToggleInterest = (id: string) => {
    if (interests.includes(id)) {
      setInterests(interests.filter(i => i !== id));
    } else {
      setInterests([...interests, id]);
    }
  };

  // Save onboarding preferences
  const handleSaveQuiz = () => {
    const updatedTrip = {
      ...trip,
      preferences: { interests, budgetLevel, pace }
    };
    onUpdateTrip(updatedTrip);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2000);
  };

  // Discover AI suggestions
  const fetchAISuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      const response = await fetch("/api/ai/recommend-activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: trip.destination,
          preferences: { interests, budgetLevel, pace }
        })
      });
      const data = await response.json();
      if (data.recommendations) {
        setCustomSuggestions(data.recommendations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // Conversational AI chatbot reply
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const userMsg = { sender: 'user' as const, content: userInput };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput("");
    setSendingMessage(true);

    try {
      const chatLogs = [...chatMessages.map(m => ({ content: m.content })), { content: userInput }];
      const response = await fetch("/api/ai/tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatLogs,
          context: {
            destination: trip.destination,
            budget: trip.budget.total,
            interests: interests
          }
        })
      });
      const data = await response.json();
      if (data.reply) {
        setChatMessages(prev => [...prev, { sender: 'assistant', content: data.reply }]);
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { sender: 'assistant', content: "Sorry, I ran into an issue connecting to the AI brain. Please retry in a second!" }]);
    } finally {
      setSendingMessage(false);
    }
  };

  // Auto generate Day-by-Day Draft Itinerary via Gemini
  const handleGenerateItinerary = async () => {
    setGeneratingItinerary(true);
    setGenStatusText("Scanning locations & mapping travel pathways...");

    try {
      setTimeout(() => setGenStatusText("Structuring time-blocked sightseeing events..."), 1500);
      setTimeout(() => setGenStatusText("Estimating local route travel durations..."), 3000);

      const days = Math.max(1, Math.round((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1);

      const response = await fetch("/api/ai/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: trip.destination,
          days: days,
          preferences: { interests, budgetLevel, pace }
        })
      });
      const data = await response.json();
      
      if (data.itinerary && data.itinerary.length > 0) {
        // Hydrate itinerary items with ids
        const newItems = data.itinerary.map((item: any, idx: number) => ({
          ...item,
          id: `item-ai-gen-${idx}-${Date.now()}`,
          tripId: trip.id
        }));

        const newLog = {
          id: "log-" + Date.now(),
          tripId: trip.id,
          user: "WHERE NEXT AI",
          action: `re-generated a fresh day-by-day customized draft itinerary for ${trip.destination}`,
          timestamp: new Date().toISOString()
        };

        const updatedTrip = {
          ...trip,
          itinerary: newItems,
          activityLog: [newLog, ...trip.activityLog]
        };

        onUpdateTrip(updatedTrip);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingItinerary(false);
      setGenStatusText("");
    }
  };

  // Quick clone of recommended suggestion into active itinerary
  const handleCloneToItinerary = (suggestion: any) => {
    const newItem = {
      id: "item-clone-" + Date.now(),
      tripId: trip.id,
      dayNumber: 1, // Add to Day 1 default
      title: suggestion.name,
      category: (suggestion.category?.toLowerCase() || "activity") as any,
      startTime: suggestion.bestTime === "Morning" ? "09:30" : suggestion.bestTime === "Afternoon" ? "14:00" : suggestion.bestTime === "Sunset" ? "17:30" : "20:00",
      endTime: suggestion.bestTime === "Morning" ? "11:30" : suggestion.bestTime === "Afternoon" ? "16:00" : suggestion.bestTime === "Sunset" ? "19:00" : "22:30",
      location: suggestion.name,
      notes: suggestion.description + ` Cost Level: ${suggestion.cost}. Recommended time: ${suggestion.bestTime}.`,
      costEstimate: suggestion.cost === "Free" ? 0 : suggestion.cost === "$" ? 15 : suggestion.cost === "$$" ? 35 : 75
    };

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: currentUser.name,
      action: `cloned AI suggestion '${suggestion.name}' into Day 1 itinerary`,
      timestamp: new Date().toISOString()
    };

    onUpdateTrip({
      ...trip,
      itinerary: [...trip.itinerary, newItem],
      activityLog: [newLog, ...trip.activityLog]
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Tab select bar */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-3.5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col gap-2">
          <button
            onClick={() => setActiveTab("assistant")}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 text-xs font-bold transition-all ${
              activeTab === "assistant"
                ? "border-[#0F2A47] bg-[#FAF6EF] text-[#0F2A47]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <MessageSquare className="w-4.5 h-4.5 text-[#FF6B4A]" /> AI Conversation Copilot
          </button>
          
          <button
            onClick={() => setActiveTab("advisor")}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 text-xs font-bold transition-all ${
              activeTab === "advisor"
                ? "border-[#0F2A47] bg-[#FAF6EF] text-[#0F2A47]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Compass className="w-4.5 h-4.5 text-[#2FB4A3]" /> Discover Custom Spots
          </button>

          <button
            onClick={() => setActiveTab("quiz")}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 text-xs font-bold transition-all ${
              activeTab === "quiz"
                ? "border-[#0F2A47] bg-[#FAF6EF] text-[#0F2A47]"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Sparkles className="w-4.5 h-4.5 text-purple-600" /> Preference Profile Quiz
          </button>
        </div>

        {/* Quick actions box */}
        <div className="bg-[#0F2A47] text-[#FAF6EF] rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#FF6B4A]" />
          <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-300 mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Core AI Engine
          </h4>
          <p className="text-xs text-gray-200 leading-relaxed mb-4">
            Need a fresh start? Our Gemini engine can auto-generate a custom, day-by-day blueprint itinerary matching your trip duration and interests in one go.
          </p>

          <button
            onClick={handleGenerateItinerary}
            disabled={generatingItinerary}
            className="w-full bg-[#FF6B4A] hover:bg-white text-white hover:text-[#0F2A47] disabled:bg-gray-500 text-xs font-bold py-2.5 rounded-xl border-2 border-[#FF6B4A] hover:border-[#0F2A47] transition-all flex items-center justify-center gap-2"
          >
            {generatingItinerary ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Cooking blueprint...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Auto-Generate Draft Blueprint
              </>
            )}
          </button>

          {generatingItinerary && (
            <span className="text-[10px] text-[#2FB4A3] font-mono mt-2 block text-center animate-pulse">
              {genStatusText}
            </span>
          )}
        </div>
      </div>

      {/* Main Tab Stage */}
      <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col h-[520px]">
        
        {/* Chat assistant Stage */}
        {activeTab === "assistant" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 max-w-[85%] ${
                    msg.sender === 'user' ? "ml-auto flex-row-reverse" : ""
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-shrink-0 items-center justify-center text-xs font-mono font-bold ${
                      msg.sender === 'user'
                        ? "border-[#0F2A47] bg-[#FAF6EF] text-[#0F2A47]"
                        : "border-[#0F2A47] bg-[#FF6B4A] text-white"
                    }`}
                  >
                    {msg.sender === 'user' ? "ME" : "AI"}
                  </div>
                  
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed font-sans border-2 ${
                      msg.sender === 'user'
                        ? "bg-[#FAF6EF] border-[#0F2A47] text-[#0F2A47]"
                        : "bg-white border-[#0F2A47]/10 text-gray-800"
                    }`}
                  >
                    {msg.content.split('\n\n').map((paragraph, pIdx) => {
                      if (paragraph.startsWith('###')) {
                        return <h5 key={pIdx} className="font-bold text-sm text-[#0F2A47] mt-2 mb-1">{paragraph.replace('###', '').trim()}</h5>;
                      }
                      if (paragraph.startsWith('* **') || paragraph.startsWith('- **') || paragraph.startsWith('1. **')) {
                        return <p key={pIdx} className="pl-4 border-l-2 border-[#FF6B4A] py-0.5 text-gray-700 italic my-1">{paragraph}</p>;
                      }
                      return <p key={pIdx} className="mb-2">{paragraph}</p>;
                    })}
                  </div>
                </div>
              ))}
              
              {sendingMessage && (
                <div className="flex gap-3 max-w-[85%] items-center text-xs text-gray-400 font-sans italic">
                  <Loader2 className="w-4 h-4 animate-spin text-[#FF6B4A]" /> AI Assistant is mapping coordinates...
                </div>
              )}
              
              <div ref={chatBottomRef} />
            </div>

            {/* Form */}
            <form onSubmit={handleSendMessage} className="flex gap-2 border-t pt-3">
              <input
                type="text"
                required
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={`Ask anything: "What should I pack for ${trip.destination}?"`}
                className="flex-1 text-xs border-2 border-[#0F2A47] rounded-xl px-3.5 py-2.5 outline-none focus:border-[#FF6B4A] transition-all bg-white"
              />
              <button
                type="submit"
                disabled={sendingMessage}
                className="bg-[#0F2A47] hover:bg-[#FF6B4A] disabled:bg-gray-300 text-white p-3 rounded-xl border-2 border-[#0F2A47] hover:border-[#FF6B4A] disabled:border-gray-300 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Discovery spot Stage */}
        {activeTab === "advisor" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="font-sans font-bold text-xs uppercase text-gray-400 tracking-wider">
                Custom recommendations for {trip.destination}
              </span>
              <button
                onClick={fetchAISuggestions}
                disabled={loadingSuggestions}
                className="flex items-center gap-1 bg-[#FAF6EF] hover:bg-[#0F2A47] border-2 border-[#0F2A47] text-[#0F2A47] hover:text-[#FAF6EF] text-xs font-bold px-3 py-1.5 rounded-xl transition-all"
              >
                {loadingSuggestions ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Querying coordinates...
                  </>
                ) : (
                  <>
                    <Compass className="w-3.5 h-3.5 animate-spin-slow" /> Generate Activity Recommendations
                  </>
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {customSuggestions.length === 0 ? (
                <div className="text-center py-16 text-gray-400 font-sans text-xs">
                  <Compass className="w-14 h-14 stroke-1 mx-auto mb-3 opacity-45" />
                  Tap generate to fetch 4 specialized activities and hidden gems tailored strictly to your preferences.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {customSuggestions.map((sug, idx) => (
                    <div key={idx} className="bg-[#FAF6EF] border-2 border-[#0F2A47]/10 hover:border-[#0F2A47] p-4 rounded-2xl flex flex-col justify-between shadow-sm hover:shadow transition-all group">
                      <div>
                        <div className="flex justify-between items-start mb-1.5">
                          <span className="bg-[#2FB4A3] text-white font-mono text-[9px] font-bold uppercase px-2 py-0.5 rounded-md">
                            {sug.category}
                          </span>
                          <span className="text-[10px] font-mono font-black text-gray-400">
                            Cost: {sug.cost} • {sug.bestTime}
                          </span>
                        </div>
                        <h5 className="font-sans font-black text-sm text-[#0F2A47] mb-1">{sug.name}</h5>
                        <p className="text-xs text-gray-600 leading-relaxed mb-3">{sug.description}</p>
                      </div>

                      <button
                        onClick={() => handleCloneToItinerary(sug)}
                        className="w-full bg-white border border-[#0F2A47] hover:bg-[#FF6B4A] hover:text-white text-[#0F2A47] text-[10px] font-bold py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1"
                      >
                        Add to Itinerary <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Onboarding Preference Quiz Stage */}
        {activeTab === "quiz" && (
          <div className="flex-1 overflow-y-auto space-y-5">
            {/* Interests checklist */}
            <div className="space-y-2">
              <label className="text-xs font-sans font-black text-[#0F2A47] uppercase block">
                1. What are your travel interests? (Select Multiple)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {INTERESTS_OPTIONS.map((opt) => {
                  const isChecked = interests.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleToggleInterest(opt.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        isChecked
                          ? "border-[#0F2A47] bg-[#FAF6EF]"
                          : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <span className="text-xs font-sans font-bold text-[#0F2A47]">{opt.label}</span>
                      {isChecked && <Check className="w-4 h-4 text-[#FF6B4A]" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Budget & Pace split */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Budget */}
              <div className="space-y-2">
                <label className="text-xs font-sans font-black text-[#0F2A47] uppercase block">
                  2. Budget Category Level
                </label>
                <div className="flex border-2 border-[#0F2A47] rounded-xl overflow-hidden text-xs">
                  {(["budget", "moderate", "luxury"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setBudgetLevel(level)}
                      className={`flex-1 py-2 font-bold transition-all capitalize ${
                        budgetLevel === level
                          ? "bg-[#0F2A47] text-white"
                          : "bg-white text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pace */}
              <div className="space-y-2">
                <label className="text-xs font-sans font-black text-[#0F2A47] uppercase block">
                  3. Speed / Travel Pace
                </label>
                <div className="flex border-2 border-[#0F2A47] rounded-xl overflow-hidden text-xs">
                  {(["relaxed", "moderate", "fast"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPace(p)}
                      className={`flex-1 py-2 font-bold transition-all capitalize ${
                        pace === p
                          ? "bg-[#0F2A47] text-white"
                          : "bg-white text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveQuiz}
              className="w-full bg-[#FF6B4A] hover:bg-[#0F2A47] text-white text-xs font-bold py-2.5 rounded-xl border-2 border-[#FF6B4A] hover:border-[#0F2A47] transition-all flex items-center justify-center gap-1"
            >
              {saveStatus ? (
                <>
                  <Check className="w-4 h-4" /> Preferences Saved!
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Save Preferences & Synchronize
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
