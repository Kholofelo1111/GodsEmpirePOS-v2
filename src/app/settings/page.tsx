"use client";

import { useState, useEffect } from "react";
import { Save, Building2, Receipt, Bell, Database, CheckCircle, Crown, Users, CalendarDays } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { Field, inputClass, textareaClass } from "@/components/ui/Field";
import type { BusinessInfo } from "@/lib/queries";

type Tab = "business" | "receipt" | "notifications" | "data" | "staff";

const tabs: { id: Tab; label: string; icon: typeof Building2 }[] = [
  { id: "business", label: "Business", icon: Building2 },
  { id: "receipt", label: "Receipt", icon: Receipt },
  { id: "notifications", label: "Alerts", icon: Bell },
  { id: "data", label: "Data", icon: Database },
  { id: "staff", label: "Staff", icon: Users },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("business");
  const [form, setForm] = useState<BusinessInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [alerts, setAlerts] = useState({ low: true, out: true, summary: true });

  const [staff, setStaff] = useState<any[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffLoaded, setStaffLoaded] = useState(false);
  const [staffDate, setStaffDate] = useState(
    () => new Date().toLocaleDateString("en-CA")
  );
  const [cashUp, setCashUp] = useState<any>(null);
  const [cashUpLoading, setCashUpLoading] = useState(false);
  const [staffError, setStaffError] = useState("");
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffSaving, setStaffSaving] = useState(false);
  const [staffForm, setStaffForm] = useState({
    fullName: "",
    displayName: "",
    username: "",
    password: "",
    role: "cashier",
  });

  useEffect(() => {
    if (tab !== "staff" || staffLoaded) return;

    setStaffLoading(true);
    setStaffError("");

    fetch(`/api/staff${staffDate ? `?date=${staffDate}` : ""}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Failed to load staff");
        return data;
      })
      .then((data) => {
        setStaff(data);
        setStaffLoaded(true);
      })
      .catch((err) => {
        setStaffError(err.message || "Failed to load staff");
      })
      .finally(() => setStaffLoading(false));
  }, [tab, staffLoaded, staffDate]);

  useEffect(() => {
    if (tab !== "staff" || !staffDate) {
      setCashUp(null);
      return;
    }

    setCashUpLoading(true);

    fetch(`/api/cash-up?date=${staffDate}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          throw new Error(data.error || "Failed to load cash-up");
        }
        return data;
      })
      .then(setCashUp)
      .catch((err) => {
        setStaffError(err.message || "Failed to load cash-up");
      })
      .finally(() => setCashUpLoading(false));
  }, [tab, staffDate]);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then(setForm)
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 4000);
      }
    } finally {
      setSaving(false);
    }
  };

  const loadStaff = async () => {
    setStaffLoading(true);
    setStaffError("");

    try {
      const res = await fetch(
        `/api/staff${staffDate ? `?date=${staffDate}` : ""}`
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load staff");
      }

      setStaff(data);
      setStaffLoaded(true);
    } catch (error: any) {
      setStaffError(error.message || "Failed to load staff");
    } finally {
      setStaffLoading(false);
    }
  };

  const addStaff = async () => {
    if (
      !staffForm.fullName.trim() ||
      !staffForm.username.trim() ||
      !staffForm.password
    ) {
      setStaffError("Full name, username and password are required.");
      return;
    }

    setStaffSaving(true);
    setStaffError("");

    try {
      const res = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(staffForm),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create staff member");
      }

      setStaffForm({
        fullName: "",
        displayName: "",
        username: "",
        password: "",
        role: "cashier",
      });

      setShowAddStaff(false);
      await loadStaff();
    } catch (error: any) {
      setStaffError(error.message || "Failed to create staff member");
    } finally {
      setStaffSaving(false);
    }
  };

  const updateStaff = async (
    id: number,
    patch: Record<string, any>
  ) => {
    setStaffError("");

    try {
      const res = await fetch("/api/staff", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update staff member");
      }

      await loadStaff();
    } catch (error: any) {
      setStaffError(error.message || "Failed to update staff member");
    }
  };

  const toggleStaff = async (
    id: number,
    isActive: boolean
  ) => {
    setStaffError("");

    try {
      const res = await fetch("/api/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update staff status");
      }

      await loadStaff();
    } catch (error: any) {
      setStaffError(error.message || "Failed to update staff status");
    }
  };

  if (loading || !form) return <Spinner label="Loading settings..." />;

  const update = (patch: Partial<BusinessInfo>) => setForm({ ...form, ...patch });

  return (
    <div className="animate-fadeIn space-y-5">
      <PageHeader title="Settings" subtitle="Business details, receipts and alerts" />

      {saved && (
        <div className="flex items-center gap-2 bg-green-400/10 border border-green-400/30 rounded-xl p-4 text-green-400 text-sm">
          <CheckCircle className="w-4 h-4" /> Settings saved successfully.
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              tab === t.id
                ? "gold-gradient text-dark-950"
                : "bg-dark-800 text-dark-300 hover:text-white"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-5 md:p-6">
        {tab === "business" && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-white">Business Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Shop name" required className="md:col-span-2">
                <input
                  value={form.name}
                  onChange={(e) => update({ name: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Phone">
                <input
                  value={form.phone}
                  onChange={(e) => update({ phone: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update({ email: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Address" className="md:col-span-2">
                <textarea
                  value={form.address}
                  onChange={(e) => update({ address: e.target.value })}
                  rows={2}
                  className={textareaClass}
                />
              </Field>
              <Field label="Currency">
                <input value="South African Rand (ZAR)" disabled className={`${inputClass} opacity-60`} />
              </Field>
              <Field label="VAT rate (%)" hint="Applied to sales when VAT is enabled at the till.">
                <input
                  type="number"
                  value={form.vatRate}
                  onChange={(e) => update({ vatRate: Number(e.target.value) })}
                  min="0"
                  max="100"
                  step="0.5"
                  className={inputClass}
                />
              </Field>
            </div>
          </div>
        )}

        {tab === "receipt" && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-white">Receipt Customisation</h2>
            <Field label="Logo URL" hint="Optional. A hosted image URL — shown at the top of printed receipts.">
              <input
                value={form.logoUrl ?? ""}
                onChange={(e) => update({ logoUrl: e.target.value })}
                className={inputClass}
                placeholder="https://example.com/logo.png"
              />
            </Field>
            <Field label="Footer message">
              <textarea
                value={form.receiptFooter}
                onChange={(e) => update({ receiptFooter: e.target.value })}
                rows={2}
                className={textareaClass}
              />
            </Field>

            <div>
              <p className="text-sm text-dark-400 mb-2">Live preview</p>
              <div className="bg-white text-black rounded-xl p-5 font-mono text-[12px] max-w-xs">
                <div className="text-center">
                  <Crown className="w-5 h-5 mx-auto mb-1" />
                  <p className="font-bold text-sm">{form.name}</p>
                  <p className="text-[10px] leading-tight">{form.address}</p>
                  <p className="text-[10px]">{form.phone}</p>
                </div>
                <div className="border-t border-dashed border-black/40 my-2 py-2 text-[10px]">
                  <div className="flex justify-between">
                    <span>1 × Sample item</span>
                    <span>R100.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VAT ({form.vatRate}%)</span>
                    <span>R{((100 * form.vatRate) / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-black/30 mt-1 pt-1">
                    <span>TOTAL</span>
                    <span>R{(100 + (100 * form.vatRate) / 100).toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-center text-[10px]">{form.receiptFooter}</p>
              </div>
            </div>
          </div>
        )}

        {tab === "staff" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Staff Management</h2>
                <p className="text-sm text-dark-400 mt-1">
                  Manage cashiers and managers, accounts and performance.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-2 w-full md:w-auto">
                <div className="w-full sm:w-auto">
                  <label className="flex items-center gap-2 text-xs text-dark-400 mb-1.5">
                    <CalendarDays className="w-4 h-4 text-gold-400" />
                    Cash-up date
                  </label>
                  <div className="relative w-full sm:w-auto">
                    <input
                      type="date"
                      value={staffDate}
                      onChange={(e) => {
                        setStaffDate(e.target.value);
                        setStaffLoaded(false);
                      }}
                      className={`${inputClass} w-full sm:w-auto`}
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    setStaffDate(new Date().toLocaleDateString("en-CA"));
                    setStaffLoaded(false);
                  }}
                  className="px-3 py-2.5 rounded-xl bg-dark-800 text-dark-300 hover:text-white text-sm"
                >
                  Today
                </button>

                <button
                  onClick={() => {
                    setShowAddStaff(!showAddStaff);
                    setStaffError("");
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 gold-gradient text-dark-950 font-semibold rounded-xl hover:opacity-90 transition-opacity"
                >
                  <Users className="w-4 h-4" />
                  {showAddStaff ? "Cancel" : "Add Staff"}
                </button>
              </div>
            </div>

            {staffError && (
              <div className="p-4 rounded-xl border border-red-400/30 bg-red-400/10 text-red-300 text-sm">
                {staffError}
              </div>
            )}

            {staffDate && (
              <section className="rounded-2xl bg-dark-900 border border-dark-700 p-5 md:p-6">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Cash-Up Summary
                    </h3>
                    <p className="text-xs text-dark-400 mt-1">
                      Daily sales and payment breakdown for {staffDate}
                    </p>
                  </div>

                  {cashUpLoading && (
                    <span className="text-xs text-dark-400">
                      Loading...
                    </span>
                  )}
                </div>

                {cashUp && !cashUpLoading && (
                  <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                      <div className="bg-dark-800 rounded-xl p-4">
                        <p className="text-xs text-dark-400">Total Sales</p>
                        <p className="text-xl font-bold text-green-400 mt-1">
                          R{Number(cashUp.total ?? 0).toFixed(2)}
                        </p>
                      </div>

                      <div className="bg-dark-800 rounded-xl p-4">
                        <p className="text-xs text-dark-400">Transactions</p>
                        <p className="text-xl font-bold text-white mt-1">
                          {cashUp.transactions ?? 0}
                        </p>
                      </div>

                      <div className="bg-dark-800 rounded-xl p-4">
                        <p className="text-xs text-dark-400">Cash</p>
                        <p className="text-xl font-bold text-gold-400 mt-1">
                          R{Number(
                            cashUp.payments?.find((p: any) => p.method === "cash")?.amount ?? 0
                          ).toFixed(2)}
                        </p>
                      </div>

                      <div className="bg-dark-800 rounded-xl p-4">
                        <p className="text-xs text-dark-400">Card</p>
                        <p className="text-xl font-bold text-cyan-400 mt-1">
                          R{Number(
                            cashUp.payments?.find((p: any) => p.method === "card")?.amount ?? 0
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-3">
                          Payment Breakdown
                        </h4>

                        {cashUp.payments?.length ? (
                          <div className="space-y-2">
                            {cashUp.payments.map((payment: any) => (
                              <div
                                key={payment.method}
                                className="flex items-center justify-between bg-dark-800 rounded-xl px-4 py-3"
                              >
                                <span className="text-sm text-dark-300 capitalize">
                                  {String(payment.method).replace(/_/g, " ")}
                                </span>
                                <span className="text-sm font-semibold text-white">
                                  R{Number(payment.amount ?? 0).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-dark-500">
                            No payments recorded.
                          </p>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-white mb-3">
                          Products Sold
                        </h4>

                        {cashUp.productsSold?.length ? (
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {cashUp.productsSold.map((product: any) => (
                              <div
                                key={product.productId}
                                className="flex items-center justify-between bg-dark-800 rounded-xl px-4 py-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm text-white truncate">
                                    {product.name}
                                  </p>
                                  <p className="text-xs text-dark-400">
                                    {product.quantity} units
                                  </p>
                                </div>

                                <span className="text-sm font-semibold text-gold-400 ml-3">
                                  R{Number(product.revenue ?? 0).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-dark-500">
                            No products sold.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div>
                          <h4 className="text-sm font-semibold text-white">
                            Cashier Reconciliation
                          </h4>
                          <p className="text-xs text-dark-400 mt-1">
                            Sales and payment totals by staff member
                          </p>
                        </div>
                      </div>

                      {cashUp.cashierBreakdown?.length ? (
                        <div className="rounded-xl border border-dark-700 overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px]">
                              <thead className="bg-dark-800">
                                <tr className="text-left text-xs text-dark-400">
                                  <th className="px-4 py-3 font-medium">Staff</th>
                                  <th className="px-4 py-3 font-medium">Transactions</th>
                                  <th className="px-4 py-3 font-medium">Revenue</th>
                                  <th className="px-4 py-3 font-medium">Cash</th>
                                  <th className="px-4 py-3 font-medium">Card</th>
                                  <th className="px-4 py-3 font-medium">Other</th>
                                </tr>
                              </thead>

                              <tbody className="divide-y divide-dark-700">
                                {cashUp.cashierBreakdown.map((cashier: any) => (
                                  <tr
                                    key={cashier.userId}
                                    className="bg-dark-900 hover:bg-dark-800/70 transition-colors"
                                  >
                                    <td className="px-4 py-3">
                                      <div>
                                        <p className="text-sm font-medium text-white">
                                          {cashier.name}
                                        </p>
                                        <p className="text-xs text-dark-500 capitalize">
                                          {cashier.role}
                                        </p>
                                      </div>
                                    </td>

                                    <td className="px-4 py-3 text-sm text-dark-300">
                                      {cashier.transactions}
                                    </td>

                                    <td className="px-4 py-3 text-sm font-semibold text-green-400">
                                      R{Number(cashier.revenue ?? 0).toFixed(2)}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-gold-400">
                                      R{Number(cashier.cash ?? 0).toFixed(2)}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-cyan-400">
                                      R{Number(cashier.card ?? 0).toFixed(2)}
                                    </td>

                                    <td className="px-4 py-3 text-sm text-dark-300">
                                      R{Number(cashier.other ?? 0).toFixed(2)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>

                              <tfoot className="bg-dark-800 border-t border-dark-700">
                                <tr>
                                  <td className="px-4 py-3 text-sm font-semibold text-white">
                                    Total
                                  </td>

                                  <td className="px-4 py-3 text-sm font-semibold text-white">
                                    {cashUp.cashierBreakdown.reduce(
                                      (sum: number, cashier: any) =>
                                        sum + Number(cashier.transactions ?? 0),
                                      0
                                    )}
                                  </td>

                                  <td className="px-4 py-3 text-sm font-semibold text-green-400">
                                    R{cashUp.cashierBreakdown
                                      .reduce(
                                        (sum: number, cashier: any) =>
                                          sum + Number(cashier.revenue ?? 0),
                                        0
                                      )
                                      .toFixed(2)}
                                  </td>

                                  <td className="px-4 py-3 text-sm font-semibold text-gold-400">
                                    R{cashUp.cashierBreakdown
                                      .reduce(
                                        (sum: number, cashier: any) =>
                                          sum + Number(cashier.cash ?? 0),
                                        0
                                      )
                                      .toFixed(2)}
                                  </td>

                                  <td className="px-4 py-3 text-sm font-semibold text-cyan-400">
                                    R{cashUp.cashierBreakdown
                                      .reduce(
                                        (sum: number, cashier: any) =>
                                          sum + Number(cashier.card ?? 0),
                                        0
                                      )
                                      .toFixed(2)}
                                  </td>

                                  <td className="px-4 py-3 text-sm font-semibold text-dark-200">
                                    R{cashUp.cashierBreakdown
                                      .reduce(
                                        (sum: number, cashier: any) =>
                                          sum + Number(cashier.other ?? 0),
                                        0
                                      )
                                      .toFixed(2)}
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-dark-800 px-4 py-6 text-center">
                          <p className="text-sm text-dark-500">
                            No cashier sales recorded for this date.
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </section>
            )}


            {showAddStaff && (
              <div className="p-5 rounded-xl bg-dark-900 border border-dark-700 space-y-4">
                <h3 className="font-semibold text-white">Add Staff Member</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Full name" required>
                    <input
                      value={staffForm.fullName}
                      onChange={(e) =>
                        setStaffForm({
                          ...staffForm,
                          fullName: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="e.g. Thabo Mokoena"
                    />
                  </Field>

                  <Field label="Display name" hint="Name shown on the POS and receipts.">
                    <input
                      value={staffForm.displayName}
                      onChange={(e) =>
                        setStaffForm({
                          ...staffForm,
                          displayName: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="e.g. Thabo"
                    />
                  </Field>

                  <Field label="Username" required>
                    <input
                      value={staffForm.username}
                      onChange={(e) =>
                        setStaffForm({
                          ...staffForm,
                          username: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Login username"
                    />
                  </Field>

                  <Field label="Password" required>
                    <input
                      type="password"
                      value={staffForm.password}
                      onChange={(e) =>
                        setStaffForm({
                          ...staffForm,
                          password: e.target.value,
                        })
                      }
                      className={inputClass}
                      placeholder="Login password"
                    />
                  </Field>

                  <Field label="Role">
                    <select
                      value={staffForm.role}
                      onChange={(e) =>
                        setStaffForm({
                          ...staffForm,
                          role: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="cashier">Cashier</option>
                      <option value="manager">Manager</option>
                    </select>
                  </Field>
                </div>

                <button
                  onClick={addStaff}
                  disabled={staffSaving}
                  className="flex items-center gap-2 px-5 py-3 gold-gradient text-dark-950 font-semibold rounded-xl disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {staffSaving ? "Creating..." : "Create Staff Account"}
                </button>
              </div>
            )}

            {staffLoading && (
              <div className="py-8">
                <Spinner label="Loading staff..." />
              </div>
            )}

            {!staffLoading && staff.length === 0 && (
              <div className="text-center py-10 rounded-xl bg-dark-900 border border-dark-700">
                <Users className="w-10 h-10 mx-auto text-dark-500 mb-3" />
                <p className="text-white font-medium">No staff members yet</p>
                <p className="text-dark-400 text-sm mt-1">
                  Add your first cashier or manager above.
                </p>
              </div>
            )}

            {!staffLoading && staff.length > 0 && (
              <div className="space-y-4">
                {staff.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl bg-dark-900 border border-dark-700 p-5"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-white font-semibold text-base">
                            {member.displayName || member.fullName}
                          </h3>

                          <span className="px-2.5 py-1 rounded-lg bg-gold-400/10 text-gold-400 text-xs font-medium capitalize">
                            {member.role}
                          </span>

                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                              member.isActive
                                ? "bg-green-400/10 text-green-400"
                                : "bg-red-400/10 text-red-400"
                            }`}
                          >
                            {member.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <p className="text-dark-400 text-sm mt-1">
                          @{member.username}
                          {member.displayName &&
                            member.displayName !== member.fullName &&
                            ` • ${member.fullName}`}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
                          <div className="bg-dark-800 rounded-xl p-3">
                            <p className="text-xs text-dark-400">Today Sales</p>
                            <p className="text-lg font-semibold text-white mt-1">
                              {member.performance?.todaySales ?? 0}
                            </p>
                          </div>

                          <div className="bg-dark-800 rounded-xl p-3">
                            <p className="text-xs text-dark-400">Today Revenue</p>
                            <p className="text-lg font-semibold text-white mt-1">
                              R{Number(member.performance?.todayRevenue ?? 0).toFixed(2)}
                            </p>
                          </div>

                          <div className="bg-dark-800 rounded-xl p-3">
                            <p className="text-xs text-dark-400">Total Sales</p>
                            <p className="text-lg font-semibold text-white mt-1">
                              {member.performance?.totalSales ?? 0}
                            </p>
                          </div>

                          <div className="bg-dark-800 rounded-xl p-3">
                            <p className="text-xs text-dark-400">Total Revenue</p>
                            <p className="text-lg font-semibold text-white mt-1">
                              R{Number(member.performance?.totalRevenue ?? 0).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                        <button
                          onClick={() =>
                            toggleStaff(member.id, !member.isActive)
                          }
                          className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                            member.isActive
                              ? "border-red-400/30 text-red-300 hover:bg-red-400/10"
                              : "border-green-400/30 text-green-300 hover:bg-green-400/10"
                          }`}
                        >
                          {member.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          onClick={() => {
                            const name = window.prompt(
                              "Enter full name:",
                              member.fullName
                            );
                            if (name !== null && name.trim()) {
                              updateStaff(member.id, {
                                fullName: name.trim(),
                              });
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl text-sm font-medium bg-dark-800 text-dark-200 hover:text-white"
                        >
                          Edit Name
                        </button>

                        <button
                          onClick={() => {
                            const name = window.prompt(
                              "Enter display name:",
                              member.displayName || ""
                            );
                            if (name !== null) {
                              updateStaff(member.id, {
                                displayName: name.trim(),
                              });
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl text-sm font-medium bg-dark-800 text-dark-200 hover:text-white"
                        >
                          Edit Display
                        </button>

                        <button
                          onClick={() => {
                            const password = window.prompt(
                              "Enter new password:"
                            );
                            if (password) {
                              updateStaff(member.id, { password });
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl text-sm font-medium bg-dark-800 text-dark-200 hover:text-white"
                        >
                          Change Password
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "notifications" && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-white">Notification Preferences</h2>
            {[
              { key: "low" as const, title: "Low stock alerts", desc: "Warn when items reach their minimum level" },
              { key: "out" as const, title: "Out of stock alerts", desc: "Warn as soon as an item hits zero" },
              { key: "summary" as const, title: "Daily sales summary", desc: "End-of-day totals on the dashboard" },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 p-4 bg-dark-900 rounded-xl border border-dark-700 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <p className="text-xs text-dark-400 mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={alerts[item.key]}
                  onChange={(e) => setAlerts({ ...alerts, [item.key]: e.target.checked })}
                  className="w-5 h-5 rounded accent-gold-400 flex-shrink-0"
                />
              </label>
            ))}
          </div>
        )}

        {(tab === "business" || tab === "receipt") && (
          <div className="mt-6 pt-5 border-t border-dark-800">
            <button
              onClick={save}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 gold-gradient text-dark-950 font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
