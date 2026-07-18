/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Users, Shield, Send, MessageSquare, History, CheckCircle, RefreshCw } from "lucide-react";
import { Collaborator, Comment, ItineraryItem, ActivityLog } from "../types";

interface CollabViewProps {
  collaborators: Collaborator[];
  comments: Comment[];
  activityLogs: ActivityLog[];
  itinerary: ItineraryItem[];
  currentUser: Collaborator;
  onChangeUserRole: (collabId: string, role: 'owner' | 'editor' | 'viewer') => void;
  onChangeActiveUser: (collabId: string) => void;
  onAddComment: (itemId: string, content: string) => void;
}

export default function CollabView({
  collaborators,
  comments,
  activityLogs,
  itinerary,
  currentUser,
  onChangeUserRole,
  onChangeActiveUser,
  onAddComment
}: CollabViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<"people" | "comments" | "history">("people");
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [commentText, setCommentText] = useState<string>("");
  const [simulatedActivity, setSimulatedActivity] = useState<string[]>([]);

  // Pre-seed comment target selector if empty
  useEffect(() => {
    if (itinerary.length > 0 && !selectedItemId) {
      setSelectedItemId(itinerary[0].id);
    }
  }, [itinerary, selectedItemId]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedItemId) return;
    onAddComment(selectedItemId, commentText);
    setCommentText("");
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "owner": return <Shield className="w-4.5 h-4.5 text-[#FF6B4A]" />;
      case "editor": return <Users className="w-4.5 h-4.5 text-[#2FB4A3]" />;
      default: return <Users className="w-4.5 h-4.5 text-gray-400" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Collaboration Left: Profile & Role Switcher */}
      <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] md:col-span-1">
        <h3 className="font-sans font-bold text-lg text-[#0F2A47] flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-[#FF6B4A]" />
          <span>Trip Workspace</span>
        </h3>
        
        {/* Permission Switch Explanation */}
        <div className="bg-[#FAF6EF] border-l-4 border-[#FF6B4A] p-3 rounded-r-lg mb-4 text-xs text-gray-700 leading-relaxed">
          <span className="font-semibold block text-[#0F2A47] mb-1">Sandbox Role Simulation:</span>
          Switch characters below to test different roles. Viewers cannot make edits.
        </div>

        {/* Collaborators List */}
        <div className="space-y-3.5">
          {collaborators.map((c) => {
            const isSelf = c.id === currentUser.id;
            return (
              <div
                key={c.id}
                className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer ${
                  isSelf
                    ? "border-[#0F2A47] bg-[#FAF6EF]"
                    : "border-gray-200 hover:border-[#0F2A47]"
                }`}
                onClick={() => onChangeActiveUser(c.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={c.avatar}
                      alt={c.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full border-2 border-[#0F2A47] object-cover"
                    />
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                        c.status === "online" ? "bg-[#2FB4A3]" : "bg-gray-400"
                      }`}
                    />
                  </div>
                  <div>
                    <span className="font-sans font-bold text-sm text-[#0F2A47] flex items-center gap-1.5">
                      {c.name}
                      {isSelf && <span className="text-[10px] bg-[#FF6B4A] text-white px-1.5 py-0.5 rounded-full">YOU</span>}
                    </span>
                    <span className="text-xs text-gray-500 block">{c.email}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="flex items-center gap-1 text-xs font-mono font-bold uppercase text-gray-600">
                    {getRoleIcon(c.role)}
                    {c.role}
                  </span>
                  
                  {/* Role select for owner simulation */}
                  {currentUser.role === "owner" && !isSelf && (
                    <select
                      value={c.role}
                      onChange={(e) => onChangeUserRole(c.id, e.target.value as any)}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[10px] bg-white border border-gray-300 rounded px-1.5 py-0.5 font-mono text-[#0F2A47]"
                    >
                      <option value="owner">Owner</option>
                      <option value="editor">Editor</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Collaboration Center & Right: Comments and Activity Logs */}
      <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] md:col-span-2 flex flex-col h-[500px]">
        {/* Navigation Tab */}
        <div className="flex border-b-2 border-gray-100 pb-3 mb-4 gap-4">
          <button
            onClick={() => setActiveSubTab("comments")}
            className={`font-sans font-bold text-sm uppercase pb-1 border-b-2 transition-all flex items-center gap-2 ${
              activeSubTab === "comments"
                ? "border-[#FF6B4A] text-[#0F2A47]"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            <MessageSquare className="w-4 h-4" /> Comments ({comments.length})
          </button>
          <button
            onClick={() => setActiveSubTab("history")}
            className={`font-sans font-bold text-sm uppercase pb-1 border-b-2 transition-all flex items-center gap-2 ${
              activeSubTab === "history"
                ? "border-[#FF6B4A] text-[#0F2A47]"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            <History className="w-4 h-4" /> Activity History ({activityLogs.length})
          </button>
        </div>

        {/* Tab Contents: Comments */}
        {activeSubTab === "comments" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* List of comments */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
              {comments.length === 0 ? (
                <div className="text-center py-10 text-gray-400 font-sans text-sm">
                  <MessageSquare className="w-12 h-12 stroke-1 mx-auto mb-2 opacity-50" />
                  No comments posted yet. Be the first to comment below!
                </div>
              ) : (
                comments.map((comment) => {
                  const targetItem = itinerary.find(it => it.id === comment.itemId);
                  return (
                    <div key={comment.id} className="flex gap-3 bg-[#FAF6EF] p-3.5 rounded-2xl border border-gray-100">
                      <img
                        src={comment.authorAvatar}
                        alt={comment.authorName}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full border border-gray-300 object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between mb-1">
                          <span className="font-sans font-bold text-sm text-[#0F2A47]">{comment.authorName}</span>
                          <span className="text-[10px] font-mono text-gray-400">
                            {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        {/* Target Itinerary Tag */}
                        {targetItem && (
                          <span className="inline-block bg-[#0F2A47]/10 text-[#0F2A47] font-mono text-[9px] font-bold uppercase px-2 py-0.5 rounded-md mb-1.5">
                            Stop: {targetItem.title}
                          </span>
                        )}
                        
                        <p className="text-sm text-gray-700 leading-relaxed break-words">{comment.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Comment Post Form */}
            {currentUser.role === "viewer" ? (
              <div className="bg-gray-100 text-gray-500 text-xs p-3 rounded-xl border text-center">
                🔒 You have viewer permissions only. Change character to Editor/Owner to leave a comment.
              </div>
            ) : (
              <form onSubmit={handlePostComment} className="flex gap-2 items-center">
                <div className="flex-1 grid grid-cols-3 gap-2">
                  <select
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                    className="col-span-1 text-xs border-2 border-[#0F2A47] rounded-xl px-2 py-2 bg-white font-sans text-[#0F2A47] outline-none"
                  >
                    <option value="">General Comment</option>
                    {itinerary.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.title.length > 20 ? it.title.substring(0, 20) + "..." : it.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Type a comment or @mention Chloe..."
                    className="col-span-2 text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 bg-white font-sans text-gray-800 outline-none focus:border-[#FF6B4A] transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#0F2A47] text-white p-2.5 rounded-xl border-2 border-[#0F2A47] hover:bg-[#FF6B4A] hover:border-[#FF6B4A] transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab Contents: History Logs */}
        {activeSubTab === "history" && (
          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
            {activityLogs.length === 0 ? (
              <div className="text-center py-10 text-gray-400 font-sans text-sm">
                <History className="w-12 h-12 stroke-1 mx-auto mb-2 opacity-50" />
                No actions recorded in this log file yet.
              </div>
            ) : (
              activityLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3.5 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2FB4A3] mt-1.5 flex-shrink-0 ring-4 ring-teal-100" />
                  <div className="flex-1">
                    <p className="text-gray-800 font-sans">
                      <span className="font-bold text-[#0F2A47]">{log.user}</span> {log.action}
                    </p>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {new Date(log.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
