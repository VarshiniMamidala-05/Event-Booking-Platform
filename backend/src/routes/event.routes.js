const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

const BOOKING_FORMATS = ['SEAT', 'TIER', 'HYBRID'];
const VISIBILITY_TYPES = ['PUBLIC', 'PRIVATE', 'INVITE_ONLY'];
const PLATFORM_FEE_TYPES = ['PERCENT', 'FIXED'];

function normalizeEnum(value, allowedValues, fallback) {
  const normalized = String(value || '').trim().toUpperCase();
  return allowedValues.includes(normalized) ? normalized : fallback;
}

function parseDateOrNull(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseImages(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).map((img) => String(img).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.filter(Boolean).map((img) => String(img).trim()).filter(Boolean);
        }
      } catch (_) {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  return [];
}

const CITY_COORDINATES = {
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Mumbai: { lat: 19.0760, lng: 72.8777 },
  Delhi: { lat: 28.7041, lng: 77.1025 },
  Hyderabad: { lat: 17.3850, lng: 78.4867 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Surat: { lat: 21.1702, lng: 72.8311 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Kanpur: { lat: 26.4499, lng: 80.3319 },
  Nagpur: { lat: 21.1458, lng: 79.0882 },
  Indore: { lat: 22.7196, lng: 75.8577 },
  Thane: { lat: 19.2183, lng: 72.9781 },
  Bhopal: { lat: 23.2599, lng: 77.4126 },
  Visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  "Pimpri-Chinchwad": { lat: 18.6270, lng: 73.8007 },
  Patna: { lat: 25.5941, lng: 85.1376 },
  Vadodara: { lat: 22.3072, lng: 73.1812 },
  Ghaziabad: { lat: 28.6692, lng: 77.4538 },
  Ludhiana: { lat: 30.9010, lng: 75.8573 },
  Agra: { lat: 27.1767, lng: 78.0081 },
  Nashik: { lat: 19.9975, lng: 73.7898 },
  Faridabad: { lat: 28.4089, lng: 77.3178 },
  Meerut: { lat: 28.9845, lng: 77.7064 },
  Rajkot: { lat: 22.3039, lng: 70.8022 },
  "Kalyan-Dombivli": { lat: 19.2403, lng: 73.1304 },
  "Vasai-Virar": { lat: 19.3914, lng: 72.8397 },
  Varanasi: { lat: 25.3176, lng: 82.9739 },
  Srinagar: { lat: 34.0837, lng: 74.7973 },
  Aurangabad: { lat: 19.8762, lng: 75.3433 },
  Dhanbad: { lat: 23.7957, lng: 86.4304 },
  Amritsar: { lat: 31.6340, lng: 74.8723 },
  "Navi Mumbai": { lat: 19.0330, lng: 73.0297 },
  "Allahabad": { lat: 25.4358, lng: 81.8463 },
  Ranchi: { lat: 23.3441, lng: 85.3096 },
  Howrah: { lat: 22.5958, lng: 88.2636 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Jabalpur: { lat: 23.1815, lng: 79.9864 },
  Gwalior: { lat: 26.2183, lng: 78.1828 },
  Vijayawada: { lat: 16.5062, lng: 80.6480 },
  Jodhpur: { lat: 26.2389, lng: 73.0243 },
  Madurai: { lat: 9.9252, lng: 78.1198 },
  Raipur: { lat: 21.2514, lng: 81.6296 },
  Kota: { lat: 25.2138, lng: 75.8648 },
  Guwahati: { lat: 26.1445, lng: 91.7362 },
  Chandigarh: { lat: 30.7333, lng: 76.7794 },
  Solapur: { lat: 17.6599, lng: 75.9064 },
  "Hubli-Dharwad": { lat: 15.3647, lng: 75.1230 },
  Vaddeswaram: { lat: 16.4013, lng: 80.4452 },
};

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function getDistanceKm(a, b) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + sinLng * sinLng * Math.cos(lat1) * Math.cos(lat2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function findNearestCity(lat, lng) {
  let bestCity = null;
  let bestDistance = Infinity;

  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    const distance = getDistanceKm({ lat, lng }, coords);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestCity = city;
    }
  }

  return bestCity;
}

function validatePublishReadiness(event, tiers) {
  const failures = [];
  const eventStartDateTime = event.date && event.time
    ? new Date(`${new Date(event.date).toISOString().slice(0, 10)}T${String(event.time).slice(0, 8)}`)
    : null;

  if (!event.title?.trim()) failures.push('Event title is required.');
  if (!event.description?.trim() || event.description.trim().length < 20) {
    failures.push('Event description must be at least 20 characters.');
  }
  if (!event.category?.trim()) failures.push('Event category is required.');
  if (!event.location?.trim()) failures.push('Event city/location is required.');
  if (!event.venue?.trim()) failures.push('Event venue is required.');
  if (!event.date) failures.push('Event date is required.');
  if (!event.time?.trim()) failures.push('Event time is required.');

  const imageList = parseImages(event.images);
  if (!imageList.length) failures.push('At least one event image is required.');

  if (event.bookingStartAt && event.bookingEndAt && event.bookingStartAt >= event.bookingEndAt) {
    failures.push('Booking start time must be before booking end time.');
  }

  if (event.bookingEndAt && eventStartDateTime && event.bookingEndAt > eventStartDateTime) {
    failures.push('Booking end time cannot be after event start time.');
  }

  if (event.taxPercent < 0 || event.taxPercent > 100) {
    failures.push('Tax percent must be between 0 and 100.');
  }

  if (event.platformFeeValue < 0) {
    failures.push('Platform fee value cannot be negative.');
  }

  if (event.platformFeeType === 'PERCENT' && event.platformFeeValue > 100) {
    failures.push('Platform fee percent must be between 0 and 100.');
  }

  if (!VISIBILITY_TYPES.includes(event.visibility)) {
    failures.push('Visibility value is invalid.');
  }

  if (event.visibility !== 'PUBLIC' && (!event.accessCode || event.accessCode.length < 4)) {
    failures.push('Access code with minimum 4 characters is required for private/invite events.');
  }

  if (!BOOKING_FORMATS.includes(event.bookingFormat)) {
    failures.push('Booking format must be SEAT, TIER, or HYBRID.');
  }

  const requiresSeatConfig = event.bookingFormat === 'SEAT' || event.bookingFormat === 'HYBRID';
  const requiresTierConfig = event.bookingFormat === 'TIER' || event.bookingFormat === 'HYBRID';

  if (requiresSeatConfig) {
    if (!event.totalSlots || event.totalSlots <= 0) {
      failures.push('Total slots must be greater than 0 for seat-based or hybrid events.');
    }
    if (!event.seatLayout?.trim()) {
      failures.push('Seat layout is required for seat-based or hybrid events.');
    }
    if (event.seatLayout !== 'openground') {
      if (!event.seatRows || event.seatRows <= 0) {
        failures.push('Seat rows must be greater than 0 for non-open-ground layouts.');
      }
      if (!event.seatsPerRow || event.seatsPerRow <= 0) {
        failures.push('Seats per row must be greater than 0 for non-open-ground layouts.');
      }
    }
  }

  if (requiresTierConfig) {
    if (!tiers.length) {
      failures.push('At least one ticket tier is required for tier-based or hybrid events.');
    }

    const invalidTier = tiers.find((tier) => {
      return !tier.name || tier.price <= 0 || tier.quantity <= 0;
    });

    if (invalidTier) {
      failures.push('Every tier must include valid name, price, and quantity.');
    }
  }

  const totalTierQuantity = tiers.reduce((sum, tier) => sum + (tier.quantity || 0), 0);
  if (requiresTierConfig && requiresSeatConfig && totalTierQuantity !== event.totalSlots) {
    failures.push('Total tier quantity must exactly match total slots for hybrid events.');
  }

  return {
    canPublish: failures.length === 0,
    failures,
  };
}

async function loadEventForValidation(eventId) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      tiers: true,
    },
  });
  if (!event) return null;
  return event;
}

// GET /api/events - List all events (with search, filters, pagination)
router.get('/', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const { search, category, city, minPrice, maxPrice, dateFrom, dateTo, featured, sort, includeHidden, page = 1, limit = 20 } = req.query;
    
    const where = {};

    if (includeHidden !== 'true') {
      where.isPublished = true;
      where.status = 'ACTIVE';
      where.visibility = 'PUBLIC';
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { venue: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category && category !== 'ALL') where.category = category;
    if (city) where.location = { contains: city, mode: 'insensitive' };
    if (featured === 'true') where.featured = true;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) where.date.lt = new Date(dateTo);
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'date') orderBy = { date: 'asc' };
    if (sort === 'popular') orderBy = { bookings: { _count: 'desc' } };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy,
        skip,
        take: parseInt(limit),
        include: {
          tiers: true,
          _count: { select: { bookings: true, reviews: true } }
        }
      }),
      prisma.event.count({ where })
    ]);

    res.json({
      message: 'Success',
      data: events,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/search?q=term - Quick search for navbar
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ data: [] });

    const events = await prisma.event.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { location: { contains: q, mode: 'insensitive' } },
          { venue: { contains: q, mode: 'insensitive' } },
        ]
      },
      select: { id: true, title: true, location: true, date: true, price: true, images: true, category: true },
      take: 6,
      orderBy: { date: 'asc' }
    });
    res.json({ data: events });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/nearby?lat=...&lng=... or /api/events/nearby?city=...
router.get('/nearby', async (req, res) => {
  try {
    const { lat, lng, city, limit = 10 } = req.query;
    let targetCity = null;

    if (city && typeof city === 'string' && city.trim()) {
      targetCity = city.trim();
    } else if (lat && lng) {
      const parsedLat = parseFloat(lat);
      const parsedLng = parseFloat(lng);
      if (!Number.isNaN(parsedLat) && !Number.isNaN(parsedLng)) {
        targetCity = findNearestCity(parsedLat, parsedLng);
      }
    }

    if (!targetCity) {
      return res.status(400).json({ error: 'Please provide lat/lng or city for nearby events.' });
    }

    const where = {
      isPublished: true,
      status: 'ACTIVE',
      visibility: 'PUBLIC',
      location: { contains: targetCity, mode: 'insensitive' }
    };

    const events = await prisma.event.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { date: 'asc' }],
      take: parseInt(limit, 10),
      include: {
        tiers: true,
        _count: { select: { bookings: true, reviews: true } }
      }
    });

    res.json({
      message: 'Success',
      region: targetCity,
      data: events,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/categories - Get categories with count
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.event.groupBy({
      by: ['category'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } }
    });
    res.json({ data: categories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/events/stats - Admin stats aggregation
router.get('/stats', async (req, res) => {
  try {
    const [totalEvents, totalBookings, revenue, totalUsers] = await Promise.all([
      prisma.event.count(),
      prisma.booking.count(),
      prisma.payment.aggregate({ _sum: { amount: true }, where: { status: 'SUCCESS' } }),
      prisma.user.count()
    ]);

    res.json({
      data: {
        totalEvents,
        totalBookings,
        totalRevenue: revenue._sum.amount || 0,
        totalUsers
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:id/shows - Create a show with optional seat inventory
router.post('/:id/shows', async (req, res) => {
  try {
    const eventId = req.params.id;
    const {
      showDate,
      startTime,
      endTime,
      venue,
      bookingStartAt,
      bookingEndAt,
      seats = [],
    } = req.body;

    if (!showDate || !startTime) {
      return res.status(400).json({ error: 'showDate and startTime are required' });
    }

    const event = await prisma.event.findUnique({ where: { id: eventId }, select: { id: true } });
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const normalizedSeats = [...new Set((seats || [])
      .map((seat) => ({
        seatCode: String(seat.seatCode || '').trim().toUpperCase(),
        section: seat.section || null,
        price: seat.price !== undefined ? parseFloat(seat.price) : null,
      }))
      .filter((seat) => Boolean(seat.seatCode)))];

    const newShow = await prisma.show.create({
      data: {
        eventId,
        venue: venue || null,
        showDate: new Date(showDate),
        startTime,
        endTime: endTime || null,
        bookingStartAt: bookingStartAt ? new Date(bookingStartAt) : null,
        bookingEndAt: bookingEndAt ? new Date(bookingEndAt) : null,
        seats: normalizedSeats.length ? {
          create: normalizedSeats,
        } : undefined,
      },
      include: {
        seats: true,
      },
    });

    return res.status(201).json({ message: 'Show created successfully', data: newShow });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// GET /api/events/:id/shows - List shows with seat stats for an event
router.get('/:id/shows', async (req, res) => {
  try {
    const eventId = req.params.id;
    const shows = await prisma.show.findMany({
      where: { eventId },
      include: {
        seats: {
          select: { status: true },
        },
      },
      orderBy: { showDate: 'asc' },
    });

    const enriched = shows.map((show) => {
      const stats = show.seats.reduce((acc, seat) => {
        acc.total += 1;
        if (seat.status === 'AVAILABLE') acc.available += 1;
        if (seat.status === 'BOOKED') acc.booked += 1;
        if (seat.status === 'LOCKED') acc.locked += 1;
        return acc;
      }, { total: 0, available: 0, booked: 0, locked: 0 });

      return {
        ...show,
        seatStats: stats,
      };
    });

    return res.json({ message: 'Success', data: enriched });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// GET /api/events/shows/:showId/seats - Seat inventory for a show
router.get('/shows/:showId/seats', async (req, res) => {
  try {
    const { showId } = req.params;
    const show = await prisma.show.findUnique({
      where: { id: showId },
      include: {
        event: { select: { id: true, title: true } },
        seats: {
          orderBy: { seatCode: 'asc' },
        },
      },
    });

    if (!show) return res.status(404).json({ error: 'Show not found' });
    return res.json({ message: 'Success', data: show });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// GET /api/events/:id - Get event details with tiers & reviews
router.get('/:id', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    const includeHidden = req.query.includeHidden === 'true';
    const accessCode = req.query.accessCode ? String(req.query.accessCode) : null;

    const event = await prisma.event.findUnique({
      where: { id: req.params.id },
      include: {
        tiers: { orderBy: { price: 'desc' } },
        partner: { select: { id: true, name: true, avatar: true } },
        reviews: {
          include: { user: { select: { name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: { select: { bookings: true, reviews: true } }
      }
    });
    if (!event) return res.status(404).json({ error: 'Event not found' });

    if (!includeHidden) {
      if (!event.isPublished || event.status !== 'ACTIVE') {
        return res.status(404).json({ error: 'Event not found' });
      }
      if (event.visibility !== 'PUBLIC' && event.accessCode !== accessCode) {
        return res.status(403).json({ error: 'Access code required for this event' });
      }
    }

    res.json({ message: 'Success', data: event });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events - Create event with tiers
router.post('/', async (req, res) => {
  try {
    let partnerId = req.body.partnerId;
    if (!partnerId) {
      const adminUser = await prisma.user.upsert({
        where: { email: 'admin@bookandvibe.com' },
        update: {},
        create: {
          name: 'System Admin',
          email: 'admin@bookandvibe.com',
          password: 'mock_password',
          role: 'ADMIN'
        }
      });
      partnerId = adminUser.id;
    }

    const bookingFormat = normalizeEnum(req.body.bookingFormat, BOOKING_FORMATS, 'HYBRID');
    const visibility = normalizeEnum(req.body.visibility, VISIBILITY_TYPES, 'PUBLIC');
    const platformFeeType = normalizeEnum(req.body.platformFeeType, PLATFORM_FEE_TYPES, 'PERCENT');
    const tiers = (req.body.tiers || []).map((tier) => ({
      name: String(tier.name || '').trim(),
      price: parseFloat(tier.price) || 0,
      quantity: parseInt(tier.quantity) || 0,
      description: tier.description || '',
      color: tier.color || 'rose',
    }));
    const totalSlots = parseInt(req.body.totalSlots) || tiers.reduce((sum, t) => sum + (parseInt(t.quantity) || 0), 0);
    const minPrice = tiers.length > 0
      ? Math.min(...tiers.map(t => parseFloat(t.price) || 0))
      : parseFloat(req.body.price) || 0;
    const images = parseImages(req.body.images || req.body.image || '');
    const bookingStartAt = parseDateOrNull(req.body.bookingStartAt);
    const bookingEndAt = parseDateOrNull(req.body.bookingEndAt);
    const publishNow = Boolean(req.body.publishNow);

    const newEvent = await prisma.event.create({
      data: {
        title: req.body.title,
        description: req.body.description,
        category: req.body.category || 'MUSIC',
        bookingFormat,
        visibility,
        accessCode: visibility === 'PUBLIC' ? null : (req.body.accessCode || null),
        location: req.body.location,
        venue: req.body.venue,
        date: new Date(req.body.date),
        time: req.body.time,
        bookingStartAt,
        bookingEndAt,
        price: minPrice,
        currency: String(req.body.currency || 'INR').toUpperCase(),
        taxPercent: parseFloat(req.body.taxPercent) || 0,
        platformFeeType,
        platformFeeValue: parseFloat(req.body.platformFeeValue) || 0,
        totalSlots: totalSlots,
        availableSlots: totalSlots,
        images: JSON.stringify(images),
        seatLayout: req.body.seating?.seatLayout || req.body.seatLayout || 'standard',
        seatRows: parseInt(req.body.seating?.rows) || null,
        seatsPerRow: parseInt(req.body.seating?.seatsPerRow) || null,
        numberedSeats: req.body.seating?.hasNumberedSeats ?? true,
        seatSelection: req.body.seating?.allowSeatSelection ?? true,
        featured: req.body.featured || false,
        status: 'DRAFT',
        isPublished: false,
        partnerId: partnerId,
        tiers: tiers.length > 0 ? {
          create: tiers.map(tier => ({
            name: tier.name,
            price: parseFloat(tier.price),
            quantity: parseInt(tier.quantity),
            available: parseInt(tier.quantity),
            description: tier.description || '',
            color: tier.color || 'rose',
          }))
        } : undefined
      },
      include: { tiers: true }
    });

    if (publishNow) {
      const reloaded = await loadEventForValidation(newEvent.id);
      const check = validatePublishReadiness(reloaded, reloaded.tiers);
      if (!check.canPublish) {
        return res.status(422).json({
          error: 'Event saved as draft but failed publish validation',
          data: newEvent,
          validation: check,
        });
      }

      const published = await prisma.event.update({
        where: { id: newEvent.id },
        data: {
          status: 'ACTIVE',
          isPublished: true,
          publishedAt: new Date(),
        },
        include: { tiers: true },
      });

      return res.status(201).json({ message: 'Event created and published successfully', data: published });
    }

    res.status(201).json({ message: 'Event saved as draft', data: newEvent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/events/:id - Update event
router.put('/:id', async (req, res) => {
  try {
    const updateData = {};
    const fields = [
      'title',
      'description',
      'category',
      'location',
      'venue',
      'time',
      'status',
      'featured',
      'accessCode',
      'currency',
    ];
    fields.forEach(f => { if (req.body[f] !== undefined) updateData[f] = req.body[f]; });

    if (req.body.date) updateData.date = new Date(req.body.date);
    if (req.body.price) updateData.price = parseFloat(req.body.price);
    if (req.body.totalSlots) updateData.totalSlots = parseInt(req.body.totalSlots);
    if (req.body.bookingStartAt !== undefined) updateData.bookingStartAt = parseDateOrNull(req.body.bookingStartAt);
    if (req.body.bookingEndAt !== undefined) updateData.bookingEndAt = parseDateOrNull(req.body.bookingEndAt);
    if (req.body.bookingFormat) updateData.bookingFormat = normalizeEnum(req.body.bookingFormat, BOOKING_FORMATS, 'HYBRID');
    if (req.body.visibility) updateData.visibility = normalizeEnum(req.body.visibility, VISIBILITY_TYPES, 'PUBLIC');
    if (req.body.taxPercent !== undefined) updateData.taxPercent = parseFloat(req.body.taxPercent) || 0;
    if (req.body.platformFeeType) updateData.platformFeeType = normalizeEnum(req.body.platformFeeType, PLATFORM_FEE_TYPES, 'PERCENT');
    if (req.body.platformFeeValue !== undefined) updateData.platformFeeValue = parseFloat(req.body.platformFeeValue) || 0;
    if (req.body.images !== undefined || req.body.image !== undefined) {
      updateData.images = JSON.stringify(parseImages(req.body.images || req.body.image || ''));
    }

    if (req.body.seating) {
      updateData.seatLayout = req.body.seating.seatLayout || 'standard';
      updateData.seatRows = parseInt(req.body.seating.rows) || null;
      updateData.seatsPerRow = parseInt(req.body.seating.seatsPerRow) || null;
      updateData.numberedSeats = req.body.seating.hasNumberedSeats ?? true;
      updateData.seatSelection = req.body.seating.allowSeatSelection ?? true;
    }

    if (updateData.visibility === 'PUBLIC') {
      updateData.accessCode = null;
    }

    if (req.body.status === 'ACTIVE') {
      return res.status(400).json({ error: 'Use publish endpoint to activate an event.' });
    }

    let updated;
    if (Array.isArray(req.body.tiers)) {
      const normalizedTiers = req.body.tiers
        .map((tier) => ({
          name: String(tier.name || '').trim(),
          price: parseFloat(tier.price) || 0,
          quantity: parseInt(tier.quantity) || 0,
          description: tier.description || '',
          color: tier.color || 'rose',
        }))
        .filter((tier) => tier.name && tier.price > 0 && tier.quantity > 0);

      const totalTierQuantity = normalizedTiers.reduce((sum, tier) => sum + tier.quantity, 0);
      if (!updateData.totalSlots && updateData.bookingFormat !== 'SEAT') {
        updateData.totalSlots = totalTierQuantity;
      }
      if (!updateData.price && normalizedTiers.length > 0) {
        updateData.price = Math.min(...normalizedTiers.map((tier) => tier.price));
      }

      updated = await prisma.$transaction(async (tx) => {
        await tx.tier.deleteMany({ where: { eventId: req.params.id } });
        const event = await tx.event.update({
          where: { id: req.params.id },
          data: {
            ...updateData,
            tiers: normalizedTiers.length
              ? {
                  create: normalizedTiers.map((tier) => ({
                    ...tier,
                    available: tier.quantity,
                  })),
                }
              : undefined,
          },
          include: { tiers: true },
        });
        return event;
      });
    } else {
      updated = await prisma.event.update({
        where: { id: req.params.id },
        data: updateData,
        include: { tiers: true }
      });
    }

    res.json({ message: 'Event updated', data: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:id/validate-publish - Validate event readiness
router.post('/:id/validate-publish', async (req, res) => {
  try {
    const event = await loadEventForValidation(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const validation = validatePublishReadiness(event, event.tiers);
    return res.json({ message: 'Validation complete', data: validation });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:id/publish - Publish only if fully valid
router.post('/:id/publish', async (req, res) => {
  try {
    const event = await loadEventForValidation(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const validation = validatePublishReadiness(event, event.tiers);
    if (!validation.canPublish) {
      return res.status(422).json({ error: 'Event is incomplete and cannot be published', data: validation });
    }

    const updated = await prisma.event.update({
      where: { id: req.params.id },
      data: {
        status: 'ACTIVE',
        isPublished: true,
        publishedAt: new Date(),
      },
      include: { tiers: true },
    });

    return res.json({ message: 'Event published successfully', data: updated });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// POST /api/events/:id/unpublish - Move event back to draft
router.post('/:id/unpublish', async (req, res) => {
  try {
    const updated = await prisma.event.update({
      where: { id: req.params.id },
      data: {
        status: 'DRAFT',
        isPublished: false,
        publishedAt: null,
      },
      include: { tiers: true },
    });

    return res.json({ message: 'Event moved to draft', data: updated });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// DELETE /api/events/:id - Delete event (cascades to tiers)
router.delete('/:id', async (req, res) => {
  try {
    await prisma.event.delete({
      where: { id: req.params.id }
    });
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
