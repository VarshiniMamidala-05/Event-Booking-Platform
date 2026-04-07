"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { User, Ticket, Calendar, MapPin, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { fetchApi } from "@/lib/api";

export default function ProfilePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    fetchApi("/bookings", { requiresAuth: true })
      .then((data) => setBookings(data.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const confirmedCount = useMemo(
    () => bookings.filter((booking) => booking.status === "CONFIRMED").length,
    [bookings]
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 pt-24 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-white border border-rose-200 rounded-3xl py-20 px-8 shadow-sm">
            <h1 className="text-3xl font-bold text-slate-900">Sign in to view your profile</h1>
            <p className="mt-4 text-slate-500">Your profile, booking history, and account settings are available after login.</p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Link href="/login" className="rounded-full bg-rose-600 px-6 py-3 text-white font-semibold hover:bg-rose-700 transition">
                Log in
              </Link>
              <Link href="/register" className="rounded-full border border-rose-600 px-6 py-3 text-rose-600 font-semibold hover:bg-rose-50 transition">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] mb-10">
          <section className="bg-white border border-rose-200 rounded-3xl p-8 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-500 text-white text-3xl font-bold">
                {user?.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">{user?.name}</h1>
                <p className="mt-2 text-slate-500">{user?.email}</p>
                <p className="mt-1 text-sm uppercase tracking-[0.2em] text-rose-600 font-semibold">{user?.role}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Total bookings</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">{bookings.length}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Confirmed</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">{confirmedCount}</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Quick actions</p>
                <div className="mt-3 flex flex-col gap-2">
                  <Link href="/tickets" className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white text-center hover:bg-rose-700 transition">
                    View bookings
                  </Link>
                  <button onClick={logout} className="rounded-full border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition">
                    Log out
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <User className="text-rose-500" size={22} />
                <h2 className="text-xl font-semibold">Account overview</h2>
              </div>
              <div className="space-y-3 text-slate-600 text-sm">
                <p><span className="font-semibold text-slate-900">Name:</span> {user?.name}</p>
                <p><span className="font-semibold text-slate-900">Email:</span> {user?.email}</p>
                
              </div>
            </div>

            <div className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <Ticket className="text-rose-500" size={22} />
                <h2 className="text-xl font-semibold">Quick links</h2>
              </div>
              <div className="space-y-3 text-sm">
                <Link href="/events" className="block rounded-2xl border border-slate-200 px-4 py-3 text-slate-700 hover:bg-rose-50 transition">
                  Browse events
                </Link>
                <Link href="/tickets" className="block rounded-2xl border border-slate-200 px-4 py-3 text-slate-700 hover:bg-rose-50 transition">
                  See ticket history
                </Link>
              </div>
            </div>
          </aside>
        </div>

        <section className="bg-white border border-rose-200 rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Booking history</h2>
              <p className="mt-2 text-slate-500">Your latest reservations and event details.</p>
            </div>
            <Link href="/tickets" className="rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition">
              Manage tickets
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-20 text-slate-500">Loading booking history...</div>
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
              <p className="font-semibold mb-2">Unable to load booking history.</p>
              <p>{error}</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-3xl">
              <p className="text-slate-500 mb-6">No bookings found yet.</p>
              <Link href="/events" className="rounded-full bg-rose-600 px-6 py-3 text-white font-semibold hover:bg-rose-700 transition">
                Discover events
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map((booking) => {
                const event = booking.event;
                const imageUrl = event.images && JSON.parse(event.images)[0]
                  ? JSON.parse(event.images)[0]
                  : "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=2070";

                return (
                  <div key={booking.id} className="rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="grid gap-6 md:grid-cols-[230px_1fr]">
                      <div className="relative h-48 md:h-full">
                        <img src={imageUrl} alt={event.title} className="absolute inset-0 h-full w-full object-cover" />
                      </div>
                      <div className="p-6 flex flex-col justify-between gap-6">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="text-xl font-semibold text-slate-900">{event.title}</h3>
                              <p className="mt-2 text-slate-500">{event.venue} · {event.location}</p>
                            </div>
                            <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-rose-600">
                              {booking.status}
                            </span>
                          </div>

                          <div className="mt-5 grid gap-3 sm:grid-cols-3 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                              <Calendar size={16} className="text-rose-500" />
                              {new Date(event.date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin size={16} className="text-rose-500" />
                              {event.venue}
                            </div>
                            <div className="flex items-center gap-2">
                              <Ticket size={16} className="text-rose-500" />
                              {booking.quantity} ticket{booking.quantity === 1 ? "" : "s"}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <p className="text-slate-900 font-semibold text-lg">${booking.totalAmount.toFixed(2)}</p>
                          <button className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-white text-sm font-semibold hover:bg-rose-700 transition">
                            <LogOut size={16} /> Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
