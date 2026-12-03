"use client";

import { useState } from "react";
import { Shield, UserPlus, X } from "lucide-react";
import { createSystemUser, updateUserRole } from "./actions";
import { formatDate } from "@/lib/format";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string | null;
  createdAt: Date | string;
}

export function UsersClient({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const adminCount = users.filter((u) => u.role === "ADMIN").length;
  const staffCount = users.filter((u) => u.role === "STAFF").length;

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await createSystemUser(formData);
    setLoading(false);

    if (!res.ok) {
      setError(res.error || "Failed to create user.");
      return;
    }

    setModalOpen(false);
  }

  async function handleRoleChange(userId: string, role: "ADMIN" | "STAFF") {
    const res = await updateUserRole(userId, role);
    if (!res.ok && res.error) {
      alert(res.error);
    }
  }

  return (
    <div className="space-y-5">
      {/* Hero Card */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd8ad] bg-[#fbf4e4] px-3 py-1 text-xs font-medium text-[#9a6e24]">
              <Shield className="h-3.5 w-3.5" />
              Access Governance &amp; Better Auth
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight">
              User Management &amp; Role Control
            </h1>
            <p className="mt-1 text-sm text-[#6b6359]">
              Manage staff credentials and enforce Admin vs. Staff permissions across modules.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#292524]"
          >
            <UserPlus className="h-4 w-4" />
            Add System User
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8a7c68]">
            Total Accounts
          </div>
          <div className="mt-1.5 text-2xl font-bold">{users.length} Users</div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9a6e24]">
            Administrators
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#9a6e24]">
            {adminCount} Admins
          </div>
        </div>
        <div className="rounded-xl border border-[#e7e0d6] bg-white p-5 shadow-sm">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Operational Staff
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-700">
            {staffCount} Staff
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-[#e7e0d6] bg-white p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#e7e0d6] text-[11px] uppercase tracking-wider text-[#8a7c68]">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Department</th>
              <th className="py-3 pr-4">Created</th>
              <th className="py-3 text-right">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ebe2]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 font-semibold text-[#181613]">
                  {u.name}{" "}
                  {u.id === currentUserId && (
                    <span className="ml-1 text-[10px] text-[#9a6e24]">(You)</span>
                  )}
                </td>
                <td className="py-3 pr-4 text-[#6b6359]">{u.email}</td>
                <td className="py-3 pr-4">{u.department || "Operations"}</td>
                <td className="py-3 pr-4 text-[#6b6359]">
                  {formatDate(u.createdAt)}
                </td>
                <td className="py-3 text-right">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      handleRoleChange(u.id, e.target.value as "ADMIN" | "STAFF")
                    }
                    className="rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-2.5 py-1 text-xs font-medium focus:border-[#9a6e24] focus:outline-none"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="STAFF">STAFF</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#e7e0d6] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Create System User</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#6b6359] hover:bg-[#f3ede3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Full Name</label>
                <input
                  name="name"
                  required
                  placeholder="e.g. Priya Nair"
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="priya@apexvolt.in"
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Password (min 6 chars)
                </label>
                <input
                  name="password"
                  type="password"
                  minLength={6}
                  required
                  className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Role</label>
                  <select
                    name="role"
                    defaultValue="STAFF"
                    className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                  >
                    <option value="STAFF">STAFF</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Department</label>
                  <input
                    name="department"
                    defaultValue="Operations"
                    required
                    className="w-full rounded-lg border border-[#e7e0d6] bg-[#faf8f4] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#141413] py-2.5 text-sm font-medium text-white hover:bg-[#292524]"
              >
                {loading ? "Creating..." : "Create User"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
