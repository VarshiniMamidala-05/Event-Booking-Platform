"use client";
import Link from "next/link";
import { CheckCircle, MapPin, Ticket, Heart, Users, Zap } from "lucide-react";

export default function AboutPage() {
  const steps = [
    {
      icon: MapPin,
      title: "Discover Nearby Events",
      description: "Browse live events happening near you with automatic location detection. Explore concerts, workshops, and experiences tailored to your location.",
    },
    {
      icon: Ticket,
      title: "Pick Your Tickets",
      description: "Choose from flexible ticket options including seat selection, tiered pricing (VIP, Gold, Silver), or open area passes.",
    },
    {
      icon: Heart,
      title: "Secure Your Spot",
      description: "Book instantly with our secure payment system. Get instant QR codes and digital tickets delivered to your inbox.",
    },
    {
      icon: Zap,
      title: "Enjoy the Experience",
      description: "Show up, scan your QR code, and enjoy unforgettable live moments. Leave reviews and share your experience.",
    },
  ];

  const features = [
    {
      icon: MapPin,
      title: "Location-Smart Discovery",
      description: "Automatic geolocation finds events near you. Manual city selection for flexible browsing.",
    },
    {
      icon: Ticket,
      title: "Flexible Ticketing",
      description: "Support for seat-based, category-based, and hybrid booking formats with real-time availability.",
    },
    {
      icon: Users,
      title: "Community First",
      description: "Connect with other event enthusiasts. Share reviews, ratings, and build your event-going community.",
    },
    {
      icon: Heart,
      title: "Curated Picks",
      description: "Personalized event recommendations based on your interests, location, and booking history.",
    },
    {
      icon: Zap,
      title: "Instant Access",
      description: "Digital tickets via QR codes. Real-time booking status and event updates via notifications.",
    },
    {
      icon: CheckCircle,
      title: "Trusted Payments",
      description: "Secure payment processing with multiple methods. 100% transparent pricing with no hidden fees.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 pt-32 pb-24">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block bg-rose-100 text-rose-700 px-4 py-2 rounded-full text-sm font-bold tracking-wide mb-6">
            Here's How It Works
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight">
            Your Gateway to Unforgettable <span className="text-rose-600">Live Moments</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 mb-10 leading-relaxed">
            From discovering nearby events to securing your spot—we make booking live experiences seamless, secure, and exciting.
          </p>
          <Link
            href="/events"
            className="inline-block bg-rose-600 hover:bg-rose-700 text-white px-8 py-4 rounded-full font-bold text-lg transition-transform hover:scale-105 shadow-lg"
          >
            Start Exploring Events
          </Link>
        </div>
      </div>

      {/* 4-Step Process */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold mb-4">Four Simple Steps</h2>
          <p className="text-lg text-slate-600">From discovery to enjoyment in minutes</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="relative group">
                {/* Connector line (hidden on mobile) */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-20 -right-4 w-8 h-0.5 bg-rose-200"></div>
                )}

                <div className="bg-white border border-slate-200 rounded-2xl p-8 hover:shadow-lg transition-shadow h-full">
                  {/* Step number circle */}
                  <div className="w-14 h-14 bg-rose-100 rounded-full flex items-center justify-center mb-6 group-hover:bg-rose-200 transition">
                    <Icon className="text-rose-600" size={28} strokeWidth={1.5} />
                  </div>

                  {/* Step label */}
                  <div className="text-sm uppercase tracking-[0.15em] text-rose-600 font-bold mb-2">
                    Step {idx + 1}
                  </div>

                  <h3 className="text-xl font-bold mb-4">{step.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Features Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold mb-4">Why Choose Book & Vibe?</h2>
          <p className="text-lg text-slate-600">Powerful features designed for event lovers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-slate-200 rounded-2xl p-8 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center mb-5 group-hover:bg-rose-200 transition">
                  <Icon className="text-rose-600" size={24} strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed text-sm">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ or CTA Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-3xl p-12 md:p-16 text-white text-center">
          <h2 className="text-4xl font-extrabold mb-6">Ready to Book Your Next Event?</h2>
          <p className="text-lg text-white/90 mb-10 max-w-2xl mx-auto">
            Discover live events near you, secure your tickets, and create unforgettable memories with friends and family.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/events"
              className="bg-white text-rose-600 hover:bg-slate-100 px-8 py-4 rounded-full font-bold text-lg transition-transform hover:scale-105"
            >
              Browse All Events
            </Link>
            <Link
              href="/nearby-top"
              className="border-2 border-white text-white hover:bg-white hover:text-rose-600 px-8 py-4 rounded-full font-bold text-lg transition-all"
            >
              See Events Near You
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="p-8">
            <div className="text-5xl font-extrabold text-rose-600 mb-3">100K+</div>
            <p className="text-lg text-slate-600">Happy Event Attendees</p>
          </div>
          <div className="p-8">
            <div className="text-5xl font-extrabold text-rose-600 mb-3">500+</div>
            <p className="text-lg text-slate-600">Live Events Monthly</p>
          </div>
          <div className="p-8">
            <div className="text-5xl font-extrabold text-rose-600 mb-3">50+</div>
            <p className="text-lg text-slate-600">Cities Covered</p>
          </div>
        </div>
      </div>
    </div>
  );
}
