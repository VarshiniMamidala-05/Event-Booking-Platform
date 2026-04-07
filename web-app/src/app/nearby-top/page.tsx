"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Compass, Sparkles, ArrowRight, RefreshCcw, Ticket } from "lucide-react";
import { useLocation } from "@/context/LocationContext";
import { fetchApi } from "@/lib/api";

export default function NearbyTopPage() {
  const { selectedLocation } = useLocation();
  const [events, setEvents] = useState<any[]>([]);
  const [region, setRegion] = useState<string>(selectedLocation.city);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detectedByGeo, setDetectedByGeo] = useState(false);

  const loadNearbyEvents = async (city: string, source: string) => {
    setLoading(true);
    setError(null);
    try {
      setRegion(city);
      const query = new URLSearchParams({ city });
      const data = await fetchApi(`/events/nearby?${query.toString()}`);
      setEvents(data.data || []);
      setDetectedByGeo(source === "geo");
    } catch (err: any) {
      setError(err.message || "Unable to load nearby events.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fallback = () => {
      loadNearbyEvents(selectedLocation.city, "fallback");
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            setLoading(true);
            setError(null);
            const query = new URLSearchParams({ lat: String(latitude), lng: String(longitude) });
            const data = await fetchApi(`/events/nearby?${query.toString()}`);
            setEvents(data.data || []);
            if (data.region) setRegion(data.region);
            setDetectedByGeo(true);
          } catch (err: any) {
            setError(err.message || "Unable to detect nearby events.");
            fallback();
          } finally {
            setLoading(false);
          }
        },
        () => {
          fallback();
        },
        { maximumAge: 1000 * 60 * 5, timeout: 10000 }
      );
    } else {
      fallback();
    }
  }, [selectedLocation.city]);

  const renderEventCard = (event: any) => {
    let imageUrl = "";
    try {
      const images = JSON.parse(event.images || "[]");
      imageUrl = Array.isArray(images) ? images[0] : images;
    } catch {
      imageUrl = event.images || "";
    }

    if (!imageUrl) {
      imageUrl = "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=2070";
    }

    return (
      <div key={event.id} className="rounded-[32px] border border-rose-200 bg-white shadow-sm overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
        <div className="relative h-64 overflow-hidden">
          <img src={imageUrl} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute left-6 bottom-6 text-white">
            <p className="text-xs uppercase tracking-[0.3em] text-rose-200">{event.category}</p>
            <h3 className="mt-2 text-2xl font-bold leading-tight">{event.title}</h3>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-2 text-rose-600">
              <MapPin size={14} /> {event.location}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-2 text-slate-700">
              <Ticket size={14} /> ₹{event.price}
            </span>
          </div>
          <p className="text-sm text-slate-500 line-clamp-3">{event.description}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-600">
              <strong className="text-slate-900">{new Date(event.date).toLocaleDateString()}</strong> · {event.time}
            </div>
            <Link href={`/events/${event.id}`} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition">
              View event
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-slate-100 text-slate-900 pb-24 pt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[36px] border border-rose-200 bg-white/90 p-10 shadow-xl backdrop-blur-xl mb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-600">
                <Compass size={18} /> Nearby Picks
              </span>
              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Top events near {region}
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
                
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
             
              <Link href="/events" className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700 transition">
                Browse all events
              </Link>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[32px] border border-dashed border-rose-200 bg-white p-16 text-center text-slate-500 shadow-sm">
            Detecting nearby events...
          </div>
        ) : error ? (
          <div className="rounded-[32px] border border-rose-200 bg-rose-50 p-10 text-center text-rose-700 shadow-sm">
            <p className="text-xl font-semibold">Unable to get nearby events.</p>
            <p className="mt-3 text-slate-600">{error}</p>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-[32px] border border-dashed border-rose-200 bg-white p-16 text-center text-slate-500 shadow-sm">
            <Sparkles size={36} className="mx-auto mb-4 text-rose-400" />
            <p className="text-xl font-semibold">No nearby events found yet.</p>
            <p className="mt-3 text-slate-600">Try another city or browse all events instead.</p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {events.map((event) => renderEventCard(event))}
          </div>
        )}
      </div>
    </div>
  );
}
