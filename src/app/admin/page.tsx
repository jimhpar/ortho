"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Users,
  TrendingUp,
  Layers,
  MousePointerClick,
  UserX,
  UserCheck,
  Trash2,
  Plus,
  ArrowLeft,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { InvestmentOffer } from "@/lib/types";

export default function AdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [offers, setOffers] = useState<InvestmentOffer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [userSearch, setUserSearch] = useState<string>("");

  const [showAddOffer, setShowAddOffer] = useState<boolean>(false);
  const [newOffer, setNewOffer] = useState<Partial<InvestmentOffer>>({
    bankName: "",
    title: "",
    type: "DPS",
    interestRate: 8.5,
    tenure: "3 Years",
    minAmount: 1000,
    riskLevel: "LOW",
    affiliateUrl: "",
    description: "",
  });

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) {
        router.push("/");
        return;
      }
      const meData = await meRes.json();
      if (meData.user?.role !== "SUPERADMIN") {
        alert("Access denied. Superadmin only.");
        router.push("/dashboard");
        return;
      }
      setCurrentUser(meData.user);

      const statsRes = await fetch("/api/admin/stats");
      if (statsRes.ok) {
        const sData = await statsRes.json();
        setStats(sData.stats);
      }

      const usersRes = await fetch("/api/admin/users");
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData.users || []);
      }

      const offersRes = await fetch("/api/investments");
      if (offersRes.ok) {
        const oData = await offersRes.json();
        setOffers(oData.offers || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleSuspend = async (user: any) => {
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        isSuspended: !user.isSuspended,
      }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, isSuspended: !user.isSuspended } : u
        )
      );
    } else {
      const err = await res.json();
      alert(err.error || "Failed to update user");
    }
  };

  const handleToggleRole = async (user: any) => {
    const newRole = user.role === "SUPERADMIN" ? "USER" : "SUPERADMIN";
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, role: newRole }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u))
      );
    } else {
      const err = await res.json();
      alert(err.error || "Failed to update role");
    }
  };

  const handleDeleteUser = async (user: any) => {
    if (!confirm(`Are you sure you want to delete user ${user.name}? This will remove all their data.`))
      return;
    const res = await fetch(`/api/admin/users?userId=${user.id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } else {
      const err = await res.json();
      alert(err.error || "Failed to delete user");
    }
  };

  const handleAddOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/investments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newOffer),
    });
    if (res.ok) {
      setShowAddOffer(false);
      loadAdminData();
    } else {
      alert("Failed to create offer");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-ortho-bg-light dark:bg-ortho-bg-dark text-gray-900 dark:text-gray-100 p-4 sm:p-8 font-sans selection:bg-ortho-accent-emerald selection:text-white transition-colors">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ortho-border-light dark:border-ortho-border-dark">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight flex items-center space-x-2 text-gray-900 dark:text-white">
                <span>Superadmin Control Center</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Ortho Admin
                </span>
              </h1>
              <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-mono">
                User management, platform metrics & affiliate partner control
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-2xl bg-white dark:bg-ortho-surface-dark hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-1.5 transition-colors border border-ortho-border-light dark:border-ortho-border-dark shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to User App</span>
            </Link>
          </div>
        </div>

        {/* System KPIs */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1 font-mono">
                <span>Total Users</span>
                <Users className="w-4 h-4 text-ortho-accent-emerald" />
              </div>
              <span className="text-3xl font-black font-mono text-gray-900 dark:text-white">
                {stats.totalUsers}
              </span>
              <span className="text-[10px] text-emerald-500 block font-mono mt-1">
                {stats.activeUsers} Active
              </span>
            </div>

            <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1 font-mono">
                <span>Total Transactions</span>
                <TrendingUp className="w-4 h-4 text-cyan-500" />
              </div>
              <span className="text-3xl font-black font-mono text-gray-900 dark:text-white">
                {stats.totalTransactions}
              </span>
              <span className="text-[10px] text-gray-400 block font-mono mt-1">
                Recorded platform-wide
              </span>
            </div>

            <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1 font-mono">
                <span>Volume (Expenses)</span>
                <span className="text-xs text-orange-500 font-mono">৳</span>
              </div>
              <span className="text-2xl font-black font-mono text-gray-900 dark:text-white">
                ৳{stats.totalExpenseVolume.toLocaleString()}
              </span>
              <span className="text-[10px] text-gray-400 block font-mono mt-1">
                Logged expense volume
              </span>
            </div>

            <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1 font-mono">
                <span>Affiliate Click Leads</span>
                <MousePointerClick className="w-4 h-4 text-amber-500" />
              </div>
              <span className="text-3xl font-black font-mono text-amber-500">
                {stats.totalAffiliateClicks}
              </span>
              <span className="text-[10px] text-gray-400 block font-mono mt-1">
                Total redirects tracked
              </span>
            </div>
          </div>
        )}

        {/* User Management Section */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                <Users className="w-4 h-4 text-ortho-accent-emerald" />
                <span>Registered Users Directory ({users.length})</span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-mono">
                Manage accounts, toggle roles and suspension
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search user..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl text-xs outline-none focus:border-ortho-accent-emerald"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/5 dark:bg-black/30 text-gray-500 font-mono uppercase text-[10px] border-b border-ortho-border-light dark:border-ortho-border-dark">
                <tr>
                  <th className="py-3 px-4">User & Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Tx Count</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Joined Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ortho-border-light dark:divide-ortho-border-dark font-sans">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-gray-900 dark:text-white">{u.name}</div>
                      <div className="text-[11px] text-gray-500 font-mono">{u.email}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      <button
                        onClick={() => handleToggleRole(u)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                          u.role === "SUPERADMIN"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                            : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300"
                        }`}
                        title="Click to toggle role"
                      >
                        {u.role}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-gray-700 dark:text-gray-300">
                      {u.transactionsCount} txns
                    </td>

                    <td className="py-3.5 px-4">
                      {u.isSuspended ? (
                        <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] font-mono border border-red-500/20">
                          Suspended
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 text-[10px] font-mono border border-green-500/20">
                          Active
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-[11px] font-mono text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleSuspend(u)}
                        className={`p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          u.isSuspended
                            ? "bg-green-500/10 hover:bg-green-500/20 text-green-500"
                            : "bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                        }`}
                        title={u.isSuspended ? "Unsuspend user" : "Suspend user"}
                      >
                        {u.isSuspended ? (
                          <UserCheck className="w-3.5 h-3.5" />
                        ) : (
                          <UserX className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => handleDeleteUser(u)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Partner Bank Affiliate Offers Manager */}
        <div className="bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                <Layers className="w-4 h-4 text-ortho-accent-emerald" />
                <span>Bank Affiliate Scheme Control</span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-ortho-muted-dark font-mono">
                Manage partner schemes & track click conversions
              </p>
            </div>

            <button
              onClick={() => setShowAddOffer(true)}
              className="px-4 py-2 rounded-2xl bg-ortho-accent-emerald hover:bg-emerald-600 text-white dark:text-black text-xs font-bold flex items-center space-x-1.5 shadow-sm shadow-emerald-500/20"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Add New Bank Scheme</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map((o) => (
              <div
                key={o.id}
                className="p-4 rounded-2xl bg-black/5 dark:bg-black/30 border border-ortho-border-light dark:border-ortho-border-dark flex items-start justify-between text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-900 dark:text-white text-sm">{o.bankName}</span>
                    <span className="px-2 py-0.2 rounded bg-black/5 dark:bg-white/10 text-ortho-accent-emerald font-mono text-[10px]">
                      {o.type}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 font-medium">{o.title}</p>
                  <p className="text-[11px] text-gray-500 font-mono">
                    Profit: {o.interestRate}% • Tenure: {o.tenure}
                  </p>
                  <p className="text-[11px] text-cyan-600 dark:text-cyan-400 font-mono font-semibold">
                    Total Clicks: {o.clicksCount || 0}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add New Offer Modal */}
      {showAddOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-md bg-white dark:bg-ortho-surface-dark border border-ortho-border-light dark:border-ortho-border-dark rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-ortho-border-light dark:border-ortho-border-dark">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">Add Bank Scheme</h3>
              <button
                onClick={() => setShowAddOffer(false)}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddOfferSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-gray-500 block mb-1">Bank Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BRAC Bank PLC"
                  value={newOffer.bankName}
                  onChange={(e) => setNewOffer({ ...newOffer, bankName: e.target.value })}
                  className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl outline-none focus:border-ortho-accent-emerald"
                />
              </div>

              <div>
                <label className="text-gray-500 block mb-1">Scheme Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Prothom Fixed Deposit"
                  value={newOffer.title}
                  onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                  className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl outline-none focus:border-ortho-accent-emerald"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-500 block mb-1">Annual Profit (%):</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newOffer.interestRate}
                    onChange={(e) =>
                      setNewOffer({ ...newOffer, interestRate: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl font-mono outline-none focus:border-ortho-accent-emerald"
                  />
                </div>
                <div>
                  <label className="text-gray-500 block mb-1">Tenure:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 3 Years"
                    value={newOffer.tenure}
                    onChange={(e) => setNewOffer({ ...newOffer, tenure: e.target.value })}
                    className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl outline-none focus:border-ortho-accent-emerald"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-500 block mb-1">Affiliate Redirection URL:</label>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={newOffer.affiliateUrl}
                  onChange={(e) =>
                    setNewOffer({ ...newOffer, affiliateUrl: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl font-mono outline-none focus:border-ortho-accent-emerald"
                />
              </div>

              <div>
                <label className="text-gray-500 block mb-1">Description:</label>
                <textarea
                  rows={2}
                  value={newOffer.description}
                  onChange={(e) =>
                    setNewOffer({ ...newOffer, description: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-black/5 dark:bg-black/40 border border-ortho-border-light dark:border-ortho-border-dark rounded-xl outline-none focus:border-ortho-accent-emerald"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddOffer(false)}
                  className="flex-1 py-2.5 rounded-xl bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 font-semibold hover:bg-black/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-ortho-accent-emerald text-white dark:text-black font-bold hover:opacity-90"
                >
                  Save Scheme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
