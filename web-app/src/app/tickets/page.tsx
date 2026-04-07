"use client";
import { useEffect, useState } from "react";
import { QrCode, Calendar, MapPin, Clock, Ticket, X } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { fetchApi } from "@/lib/api";

export default function MyTicketsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const qrValue = selectedBooking?.qrCode || selectedBooking?.id || "";
  const qrImageSrc = qrValue
    ? `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(qrValue)}`
    : "";
  const selectedSeatNumbers = (() => {
    if (!selectedBooking?.seatNumbers) return [];
    try {
      const parsed = JSON.parse(selectedBooking.seatNumbers);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [selectedBooking.seatNumbers];
    }
  })();

  const selectedTicketCount = selectedBooking
    ? selectedBooking.quantity ?? selectedBooking.items?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) ?? selectedSeatNumbers.length
    : 0;

  const { isAuthenticated } = useAuth();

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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-rose-50 text-slate-800 pt-24 pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-white border border-rose-200 rounded-3xl py-20 px-8 shadow-sm">
            <p className="text-2xl font-semibold text-slate-900">Please log in to view your tickets.</p>
            <p className="mt-4 text-slate-500">Your booking history is private and requires an active session.</p>
            <Link href="/login" className="inline-flex mt-8 items-center justify-center rounded-full bg-rose-600 px-7 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition">
              Sign in to continue
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-rose-50 text-slate-800 pt-24 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <header className="mb-12 border-b border-rose-200 pb-6 flex items-center gap-4">
          <Ticket size={40} className="text-rose-500" />
          <div>
            <h1 className="text-4xl font-bold">My Digital Tickets</h1>
            <p className="text-slate-500 mt-2">Manage your upcoming experiences and event passes.</p>
          </div>
        </header>

        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading your tickets...</div>
        ) : error ? (
          <div className="text-center py-20 bg-white border border-rose-200 rounded-3xl">
            <p className="text-rose-600 font-semibold mb-4">Unable to load your bookings.</p>
            <p className="text-slate-500 mb-6">{error}</p>
            <button onClick={() => window.location.reload()} className="inline-flex items-center justify-center rounded-full bg-rose-600 px-6 py-3 text-white hover:bg-rose-700 transition">
              Retry
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20 bg-white border border-dashed border-rose-200 rounded-3xl">
            <p className="text-slate-500 mb-6">You haven't booked any events yet.</p>
            <Link href="/" className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-full font-bold transition">
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking: any) => {
              const event = booking.event;
              const imageUrl = event.images && JSON.parse(event.images)[0]
                ? JSON.parse(event.images)[0]
                : "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=2070";

              return (
                <div key={booking.id} className="bg-white border border-rose-200 rounded-3xl overflow-hidden flex flex-col md:flex-row hover:bg-rose-100 transition group shadow-lg shadow-rose-500/5">
                  <div className="md:w-1/3 h-48 md:h-auto relative">
                    <img src={imageUrl} alt={event.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-rose-50 hidden md:block" />
                  </div>
                  
                  <div className="p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <h2 className="text-2xl font-bold">{event.title}</h2>
                        <span className="bg-green-500/20 text-green-400 text-xs px-3 py-1 rounded-full font-bold border border-green-500/30">
                          {booking.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2"><Calendar size={16} className="text-rose-400" /> {new Date(event.date).toLocaleDateString()}</div>
                        <div className="flex items-center gap-2"><Clock size={16} className="text-rose-400" /> {event.time}</div>
                        <div className="flex items-center gap-2 col-span-2"><MapPin size={16} className="text-rose-400" /> {event.venue}, {event.location}</div>
                      </div>
                    </div>

                    <div className="border-t border-rose-200 mt-6 pt-6 flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Order Amount</p>
                        <p className="font-bold text-lg">${booking.totalAmount.toFixed(2)} <span className="text-sm font-normal text-slate-500">({booking.quantity}x Tickets)</span></p>
                      </div>
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="flex items-center gap-2 border border-rose-500/50 text-rose-400 hover:bg-rose-500 hover:text-white px-4 py-2 rounded-xl transition"
                      >
                        <QrCode size={18} /> View QR TKT
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
          <div className="w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl ring-1 ring-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Your QR Ticket</h2>
                <p className="text-sm text-slate-500">Show this QR code at the event entrance.</p>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-6 px-6 py-6 md:grid-cols-[1fr_1fr]">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center">
                <div className="inline-flex h-72 w-72 items-center justify-center rounded-3xl bg-white p-4 shadow-sm mx-auto">
                  <img src={qrImageSrc} alt="Ticket QR code" className="h-full w-full object-contain" />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-700">Scan this code at entry</p>
              </div>

              <div className="space-y-5 p-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Event</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{selectedBooking.event?.title || "Untitled event"}</p>
                  <p className="mt-2 text-sm text-slate-500">You have <span className="font-semibold text-slate-900">{selectedTicketCount}</span> ticket{selectedTicketCount === 1 ? "" : "s"} for this event.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Date</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">{new Date(selectedBooking.event?.date || selectedBooking.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Tickets</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">{selectedTicketCount} x</p>
                  </div>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Ticket Code</p>
                  <p className="mt-2 break-words text-sm font-semibold text-slate-900">{qrValue}</p>
                </div>
                {selectedSeatNumbers.length > 0 && (
                  <div className="rounded-3xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Seat Numbers</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900">{selectedSeatNumbers.join(', ')}</p>
                  </div>
                )}
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="w-full rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
