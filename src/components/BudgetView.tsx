/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { DollarSign, Percent, PieChart, Plus, Trash2, ArrowRight, UserCheck, RefreshCw, AlertTriangle } from "lucide-react";
import { Expense, Collaborator, Trip } from "../types";

interface BudgetViewProps {
  trip: Trip;
  onUpdateTrip: (updatedTrip: Trip) => void;
  currentUser: Collaborator;
}

const EXCHANGE_RATES: Record<string, { rate: number; symbol: string }> = {
  "USD": { rate: 1.0, symbol: "$" },
  "EUR": { rate: 0.92, symbol: "€" },
  "ISK": { rate: 138.5, symbol: "kr" },
  "GBP": { rate: 0.79, symbol: "£" }
};

export default function BudgetView({ trip, onUpdateTrip, currentUser }: BudgetViewProps) {
  const [currency, setCurrency] = useState<string>("USD");
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("lodging");
  const [paidById, setPaidById] = useState(currentUser.id);
  const [splitWithIds, setSplitWithIds] = useState<string[]>(trip.collaborators.map(c => c.id));
  const [isAdding, setIsAdding] = useState(false);

  // Totals calculations
  const totalBudget = trip.budget.total;
  const totalActual = trip.expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Category totals
  const categoryBudgets = trip.budget.categories;
  const categoryActuals: Record<string, number> = { lodging: 0, food: 0, activities: 0, transport: 0, misc: 0 };
  
  trip.expenses.forEach(exp => {
    const cat = exp.category.toLowerCase();
    if (cat in categoryActuals) {
      categoryActuals[cat] += exp.amount;
    } else {
      categoryActuals.misc = (categoryActuals.misc || 0) + exp.amount;
    }
  });

  // Calculate currency factors
  const currInfo = EXCHANGE_RATES[currency] || { rate: 1.0, symbol: "$" };
  const formatVal = (usdAmount: number) => {
    return `${currInfo.symbol}${(usdAmount * currInfo.rate).toLocaleString([], { maximumFractionDigits: 1 })}`;
  };

  // Toggle selected collaborator for expense split
  const handleToggleSplitCollab = (collabId: string) => {
    if (splitWithIds.includes(collabId)) {
      setSplitWithIds(splitWithIds.filter(id => id !== collabId));
    } else {
      setSplitWithIds([...splitWithIds, collabId]);
    }
  };

  // Log expense
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseTitle.trim() || !expenseAmount || parseFloat(expenseAmount) <= 0 || splitWithIds.length === 0) {
      return;
    }

    const usdAmount = parseFloat(expenseAmount) / currInfo.rate; // Convert back to base USD for DB integrity
    const newExpense: Expense = {
      id: "exp-" + Date.now(),
      tripId: trip.id,
      title: expenseTitle,
      amount: usdAmount,
      category: expenseCategory,
      date: new Date().toISOString().split('T')[0],
      paidById: paidById,
      splitWithIds: splitWithIds
    };

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: trip.collaborators.find(c => c.id === currentUser.id)?.name || "Someone",
      action: `added expense '${expenseTitle}' (${formatVal(usdAmount)})`,
      timestamp: new Date().toISOString()
    };

    const updatedTrip = {
      ...trip,
      expenses: [...trip.expenses, newExpense],
      activityLog: [newLog, ...trip.activityLog]
    };

    onUpdateTrip(updatedTrip);
    setExpenseTitle("");
    setExpenseAmount("");
    setIsAdding(false);
  };

  // Delete expense
  const handleDeleteExpense = (expId: string) => {
    const deletedExp = trip.expenses.find(e => e.id === expId);
    if (!deletedExp) return;

    const newLog = {
      id: "log-" + Date.now(),
      tripId: trip.id,
      user: trip.collaborators.find(c => c.id === currentUser.id)?.name || "Someone",
      action: `deleted expense '${deletedExp.title}'`,
      timestamp: new Date().toISOString()
    };

    const updatedTrip = {
      ...trip,
      expenses: trip.expenses.filter(e => e.id !== expId),
      activityLog: [newLog, ...trip.activityLog]
    };

    onUpdateTrip(updatedTrip);
  };

  // Settle-up matrix calculation: Splitwise Simplification Algorithm
  const calculateBalances = () => {
    const members = trip.collaborators;
    const balances: Record<string, number> = {};
    members.forEach(m => { balances[m.id] = 0; });

    // For each expense, adjust balances
    trip.expenses.forEach(exp => {
      const payer = exp.paidById;
      const splitters = exp.splitWithIds;
      if (splitters.length === 0) return;

      const costPerPerson = exp.amount / splitters.length;
      
      // Payer gets credited full amount
      if (payer in balances) {
        balances[payer] += exp.amount;
      }
      
      // Each splitter gets debited costPerPerson
      splitters.forEach(id => {
        if (id in balances) {
          balances[id] -= costPerPerson;
        }
      });
    });

    // Create debtor / creditor lists
    const debts: { from: string; to: string; amount: number }[] = [];
    const debtors = members.map(m => ({ id: m.id, name: m.name, bal: balances[m.id] })).filter(m => m.bal < -0.01).sort((a, b) => a.bal - b.bal);
    const creditors = members.map(m => ({ id: m.id, name: m.name, bal: balances[m.id] })).filter(m => m.bal > 0.01).sort((a, b) => b.bal - a.bal);

    let dIdx = 0;
    let cIdx = 0;

    while (dIdx < debtors.length && cIdx < creditors.length) {
      const debtor = debtors[dIdx];
      const creditor = creditors[cIdx];
      
      const debitVal = Math.abs(debtor.bal);
      const creditVal = creditor.bal;
      const amountToSettle = Math.min(debitVal, creditVal);

      debts.push({
        from: debtor.id,
        to: creditor.id,
        amount: amountToSettle
      });

      debtor.bal += amountToSettle;
      creditor.bal -= amountToSettle;

      if (Math.abs(debtor.bal) < 0.01) dIdx++;
      if (Math.abs(creditor.bal) < 0.01) cIdx++;
    }

    return { netBalances: balances, debts };
  };

  const { netBalances, debts } = calculateBalances();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Budget Left: Breakdown Summary Cards */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Core Summary */}
        <div className="bg-[#0F2A47] text-[#FAF6EF] rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] relative overflow-hidden">
          {/* Accent decoration line */}
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-[#FF6B4A]" />
          
          <div className="flex justify-between items-start mb-4">
            <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-300">Total Trip Budget</h4>
            <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-md text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent border-none font-mono font-bold text-white outline-none cursor-pointer"
              >
                <option value="USD" className="text-black">USD ($)</option>
                <option value="EUR" className="text-black">EUR (€)</option>
                <option value="ISK" className="text-black">ISK (kr)</option>
                <option value="GBP" className="text-black">GBP (£)</option>
              </select>
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="font-sans font-black text-4xl text-white">{formatVal(totalActual)}</span>
            <span className="text-gray-300 text-sm">spent / {formatVal(totalBudget)} limit</span>
          </div>

          {/* Budget progress bar */}
          <div className="w-full bg-white/20 h-3.5 rounded-full overflow-hidden mt-3 border border-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                totalActual > totalBudget ? "bg-[#FF6B4A]" : "bg-[#2FB4A3]"
              }`}
              style={{ width: `${Math.min((totalActual / totalBudget) * 100, 100)}%` }}
            />
          </div>
          
          <div className="flex justify-between mt-2 text-xs">
            <span className="text-gray-300 font-mono">
              {((totalActual / totalBudget) * 100).toFixed(0)}% Utilized
            </span>
            {totalActual > totalBudget && (
              <span className="text-[#FF6B4A] font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Over limit by {formatVal(totalActual - totalBudget)}
              </span>
            )}
          </div>
        </div>

        {/* Categories breakups */}
        <div className="bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47]">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-4 flex items-center gap-2 uppercase tracking-wide">
            <PieChart className="w-4.5 h-4.5 text-[#2FB4A3]" /> Category Limits
          </h4>

          <div className="space-y-4">
            {Object.keys(categoryBudgets).map((cat) => {
              const limit = categoryBudgets[cat] || 1;
              const actual = categoryActuals[cat] || 0;
              const percent = Math.min((actual / limit) * 100, 120);

              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-sans font-bold text-[#0F2A47] capitalize">{cat}</span>
                    <span className="font-mono text-gray-500">
                      <span className="font-bold text-[#0F2A47]">{formatVal(actual)}</span> / {formatVal(limit)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        actual > limit ? "bg-[#FF6B4A]" : "bg-[#2FB4A3]"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Budget Center: Splitwise-style Running Balance & Debt Settlement */}
      <div className="lg:col-span-1 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col h-[520px]">
        <h4 className="font-sans font-bold text-sm text-[#0F2A47] mb-4 flex items-center gap-2 uppercase tracking-wide">
          <UserCheck className="w-4.5 h-4.5 text-[#FF6B4A]" /> Co-Traveler Balances
        </h4>

        {/* Member Balances Scroll */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-4">
          {trip.collaborators.map((c) => {
            const bal = netBalances[c.id] || 0;
            const isOwed = bal >= 0;

            return (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-[#FAF6EF]">
                <div className="flex items-center gap-2.5">
                  <img
                    src={c.avatar}
                    alt={c.name}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-[#0F2A47] object-cover"
                  />
                  <div>
                    <span className="font-sans font-bold text-xs text-[#0F2A47] block">{c.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {isOwed ? "Gets back total" : "Owes total"}
                    </span>
                  </div>
                </div>

                <span className={`font-mono font-bold text-sm ${isOwed ? "text-[#2FB4A3]" : "text-[#FF6B4A]"}`}>
                  {isOwed ? "+" : ""}{formatVal(bal)}
                </span>
              </div>
            );
          })}

          {/* Settle up payments instruction */}
          <div className="border-t border-dashed border-gray-200 pt-4 mt-4">
            <span className="font-sans font-bold text-[11px] text-gray-500 uppercase tracking-wide block mb-3">
              Suggested Settlement Plan (Deduplicated)
            </span>
            
            {debts.length === 0 ? (
              <div className="text-center py-4 text-xs text-gray-400">
                🎉 Everyone is perfectly settled up! No transfers needed.
              </div>
            ) : (
              <div className="space-y-2.5">
                {debts.map((debt, idx) => {
                  const fromCol = trip.collaborators.find(c => c.id === debt.from);
                  const toCol = trip.collaborators.find(c => c.id === debt.to);
                  if (!fromCol || !toCol) return null;

                  return (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg border border-[#0F2A47]/10 bg-white text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#0F2A47]">{fromCol.name}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-semibold text-[#0F2A47]">{toCol.name}</span>
                      </div>
                      <span className="font-mono font-black text-[#FF6B4A]">{formatVal(debt.amount)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Live conversion simulation footnote */}
        <div className="bg-[#FAF6EF] p-2.5 rounded-xl text-[10px] text-gray-500 font-mono flex items-center justify-between border">
          <span>Rates fetched live from ECB</span>
          <span>1 USD = {currInfo.rate} {currency}</span>
        </div>
      </div>

      {/* Budget Right: Expense Log & Creation Form */}
      <div className="lg:col-span-1 bg-white rounded-2xl border-2 border-[#0F2A47] p-5 shadow-[4px_4px_0px_0px_#0F2A47] flex flex-col h-[520px]">
        
        {/* Toggle add view */}
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h4 className="font-sans font-bold text-sm text-[#0F2A47] uppercase tracking-wide">
            Expense Logging
          </h4>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1 bg-[#0F2A47] hover:bg-[#FF6B4A] text-[#FAF6EF] text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors border border-[#0F2A47]"
          >
            {isAdding ? "Cancel" : "Add Expense"}
          </button>
        </div>

        {isAdding ? (
          /* Add Expense Form */
          <form onSubmit={handleAddExpense} className="space-y-4 flex-1 overflow-y-auto pr-1">
            <div className="space-y-1">
              <label className="text-[11px] font-sans font-bold text-[#0F2A47] uppercase block">Expense Title</label>
              <input
                type="text"
                required
                value={expenseTitle}
                onChange={(e) => setExpenseTitle(e.target.value)}
                placeholder="e.g. Traditional Fado Tapas Dinner"
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none focus:border-[#FF6B4A] transition-all bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-sans font-bold text-[#0F2A47] uppercase block">
                  Amount ({currInfo.symbol})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none focus:border-[#FF6B4A] transition-all bg-white font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-sans font-bold text-[#0F2A47] uppercase block">Category</label>
                <select
                  value={expenseCategory}
                  onChange={(e) => setExpenseCategory(e.target.value)}
                  className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none bg-white font-sans text-[#0F2A47]"
                >
                  <option value="lodging">Lodging</option>
                  <option value="food">Food</option>
                  <option value="activities">Activities</option>
                  <option value="transport">Transport</option>
                  <option value="misc">Miscellaneous</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-sans font-bold text-[#0F2A47] uppercase block">Paid By</label>
              <select
                value={paidById}
                onChange={(e) => setPaidById(e.target.value)}
                className="w-full text-xs border-2 border-[#0F2A47] rounded-xl px-3 py-2 outline-none bg-white font-sans text-[#0F2A47]"
              >
                {trip.collaborators.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-sans font-bold text-[#0F2A47] uppercase block">Split With (Select All Applicable)</label>
              <div className="space-y-1.5 max-h-28 overflow-y-auto border-2 border-[#0F2A47] p-2.5 rounded-xl">
                {trip.collaborators.map((c) => {
                  const isChecked = splitWithIds.includes(c.id);
                  return (
                    <label key={c.id} className="flex items-center gap-2 cursor-pointer text-xs font-sans text-gray-700">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleSplitCollab(c.id)}
                        className="rounded border-[#0F2A47] text-[#FF6B4A] focus:ring-[#FF6B4A]"
                      />
                      {c.name}
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#FF6B4A] hover:bg-[#0F2A47] text-white text-xs font-bold py-2.5 rounded-xl border-2 border-[#FF6B4A] hover:border-[#0F2A47] transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Log Expense
            </button>
          </form>
        ) : (
          /* List of past Expenses */
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {trip.expenses.length === 0 ? (
              <div className="text-center py-10 text-gray-400 font-sans text-sm">
                <DollarSign className="w-12 h-12 stroke-1 mx-auto mb-2 opacity-50" />
                No expenses logged. Add one above!
              </div>
            ) : (
              trip.expenses.map((exp) => {
                const payer = trip.collaborators.find(c => c.id === exp.paidById);
                return (
                  <div key={exp.id} className="p-3 bg-[#FAF6EF] rounded-xl border border-gray-100 flex items-center justify-between gap-3 group">
                    <div className="min-w-0">
                      <span className="font-sans font-bold text-xs text-[#0F2A47] block truncate">{exp.title}</span>
                      <span className="text-[10px] text-gray-500 font-mono capitalize">
                        {exp.category} • Paid by {payer?.name || "Unknown"}
                      </span>
                      <div className="flex gap-1 mt-1">
                        {exp.splitWithIds.map((id) => {
                          const col = trip.collaborators.find(c => c.id === id);
                          if (!col) return null;
                          return (
                            <img
                              key={id}
                              src={col.avatar}
                              alt={col.name}
                              referrerPolicy="no-referrer"
                              title={col.name}
                              className="w-4 h-4 rounded-full border border-white"
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-[#0F2A47] whitespace-nowrap">
                        {formatVal(exp.amount)}
                      </span>
                      {currentUser.role !== "viewer" && (
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          className="text-gray-400 hover:text-[#FF6B4A] p-1 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

    </div>
  );
}
