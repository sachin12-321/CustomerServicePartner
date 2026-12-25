const User = require('../models/User');
const Worker = require('../models/Worker');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Complaint = require('../models/Complaint');
const { recalculateWorkerRating } = require('./ratingService');
const env = require('../config/env');

const DEFAULT_SERVICES = [
  {
    name: 'Electrician',
    description: 'Wiring, switchboards, lighting installation, inverter setup, and electrical fault repairs.',
    icon: 'Zap',
    basePrice: 299,
  },
  {
    name: 'Plumber',
    description: 'Leak repairs, pipe fittings, tap installations, bathroom fixtures, and drainage unclogging.',
    icon: 'Droplets',
    basePrice: 249,
  },
  {
    name: 'Carpenter',
    description: 'Furniture repair, custom woodwork, door hinges, locks, modular kitchen fixes, and shelving.',
    icon: 'Hammer',
    basePrice: 349,
  },
  {
    name: 'AC Repair',
    description: 'AC servicing, gas refilling, cooling diagnostics, PCB repair, and split/window installation.',
    icon: 'Wind',
    basePrice: 499,
  },
  {
    name: 'Painter',
    description: 'Interior and exterior painting, waterproofing, wall putty, texture finishes, and touch-ups.',
    icon: 'Paintbrush',
    basePrice: 599,
  },
  {
    name: 'Mechanic',
    description: 'Two-wheeler and car doorstep servicing, battery jump-start, brake checks, and diagnostics.',
    icon: 'Car',
    basePrice: 399,
  },
  {
    name: 'Cleaning',
    description: 'Deep home cleaning, kitchen degreasing, bathroom sanitization, sofa and carpet shampooing.',
    icon: 'Sparkles',
    basePrice: 699,
  },
  {
    name: 'Appliance Repair',
    description: 'Refrigerator, washing machine, microwave, RO purifier, and geyser troubleshooting and repair.',
    icon: 'Wrench',
    basePrice: 349,
  },
];

async function ensureDefaultServices() {
  const created = [];
  for (const svc of DEFAULT_SERVICES) {
    let doc = await Service.findOne({ name: svc.name });
    if (!doc) {
      doc = await Service.create({ ...svc, status: 'Active' });
    }
    created.push(doc);
  }
  return created;
}

async function seedDemoData() {
  const services = await ensureDefaultServices();
  const serviceMap = new Map(services.map((s) => [s.name, s]));

  // 1. Admin user
  let admin = await User.findOne({ email: env.adminEmail });
  if (!admin) {
    admin = await User.create({
      name: env.adminName,
      email: env.adminEmail,
      phone: '9999900000',
      password: env.adminPassword,
      role: 'admin',
      city: 'Bengaluru',
      address: 'WorkConnect HQ, MG Road, Bengaluru',
    });
  }

  // Only seed demo accounts/bookings if no workers exist yet
  const existingWorkers = await Worker.countDocuments();
  if (existingWorkers > 0) {
    return { skipped: true, servicesCount: services.length };
  }

  // 2. Demo customers
  const customersInput = [
    {
      name: 'Ananya Sharma',
      email: 'ananya@example.com',
      phone: '9876543210',
      password: 'Password@123',
      city: 'Bengaluru',
      address: '42 Indiranagar 100 Feet Road, Bengaluru',
    },
    {
      name: 'Rohan Mehta',
      email: 'rohan@example.com',
      phone: '9876543211',
      password: 'Password@123',
      city: 'Mumbai',
      address: '18 Bandra West, Linking Road, Mumbai',
    },
  ];
  const customers = [];
  for (const c of customersInput) {
    let doc = await User.findOne({ email: c.email });
    if (!doc) doc = await User.create({ ...c, role: 'customer' });
    customers.push(doc);
  }

  // 3. Demo workers across all 8 categories
  const workersInput = [
    {
      name: 'Rajesh Kumar',
      email: 'rajesh.electric@example.com',
      phone: '9811100001',
      city: 'Bengaluru',
      locality: 'Indiranagar',
      address: '12th Main, Indiranagar, Bengaluru',
      lat: 12.9716,
      lng: 77.6412,
      category: 'Electrician',
      skills: ['Wiring', 'MCB & Panel', 'Ceiling Fan', 'Inverter Setup', 'LED Lighting'],
      experience: 9,
      servicePrice: 299,
      verificationStatus: 'Approved',
      description: 'Certified licensed electrician specializing in safe home wiring, short-circuit troubleshooting, smart switches, and inverter installations.',
      completedJobs: 142,
      totalEarnings: 68400,
    },
    {
      name: 'Vikram Singh',
      email: 'vikram.plumb@example.com',
      phone: '9811100002',
      city: 'Bengaluru',
      locality: 'Koramangala',
      address: '4th Block, Koramangala, Bengaluru',
      lat: 12.9352,
      lng: 77.6245,
      category: 'Plumber',
      skills: ['Leak Repair', 'Bathroom Fittings', 'Pipe Replacement', 'Water Tank', 'Drain Cleaning'],
      experience: 7,
      servicePrice: 249,
      verificationStatus: 'Approved',
      description: 'Fast and clean plumbing solutions for apartments and independent homes. Guaranteed leak-free fittings and transparent pricing.',
      completedJobs: 118,
      totalEarnings: 49200,
    },
    {
      name: 'Suresh Verma',
      email: 'suresh.carp@example.com',
      phone: '9811100003',
      city: 'Mumbai',
      locality: 'Andheri West',
      address: 'Lokhandwala Complex, Andheri West, Mumbai',
      lat: 19.1364,
      lng: 72.8296,
      category: 'Carpenter',
      skills: ['Door Locks', 'Modular Kitchen', 'Furniture Repair', 'Wardrobe Sliding', 'Shelving'],
      experience: 11,
      servicePrice: 349,
      verificationStatus: 'Approved',
      description: 'Experienced craftsman for furniture restoration, custom shelving, smart door locks, and modular cabinet alignments.',
      completedJobs: 96,
      totalEarnings: 58300,
    },
    {
      name: 'Imran Khan',
      email: 'imran.ac@example.com',
      phone: '9811100004',
      city: 'Bengaluru',
      locality: 'Whitefield',
      address: 'ITPL Main Road, Whitefield, Bengaluru',
      lat: 12.9698,
      lng: 77.75,
      category: 'AC Repair',
      skills: ['Jet Pump Servicing', 'Gas Refilling', 'Split AC Install', 'PCB Repair', 'Cooling Fix'],
      experience: 8,
      servicePrice: 499,
      verificationStatus: 'Approved',
      description: 'Authorized-grade AC technician experienced with Daikin, LG, Voltas, Samsung, and Blue Star split and window units.',
      completedJobs: 204,
      totalEarnings: 129000,
    },
    {
      name: 'Manoj Patel',
      email: 'manoj.paint@example.com',
      phone: '9811100005',
      city: 'Mumbai',
      locality: 'Bandra West',
      address: 'Pali Hill, Bandra West, Mumbai',
      lat: 19.0607,
      lng: 72.8295,
      category: 'Painter',
      skills: ['Interior Painting', 'Waterproofing', 'Texture Walls', 'Wood Polish', 'Wall Putty'],
      experience: 10,
      servicePrice: 599,
      verificationStatus: 'Approved',
      description: 'Clean, dust-free residential painting team delivering crisp finishes, dampness waterproofing, and custom accent walls.',
      completedJobs: 64,
      totalEarnings: 112500,
    },
    {
      name: 'Arjun Nair',
      email: 'arjun.mech@example.com',
      phone: '9811100006',
      city: 'Delhi',
      locality: 'Dwarka',
      address: 'Sector 12, Dwarka, New Delhi',
      lat: 28.5921,
      lng: 77.046,
      category: 'Mechanic',
      skills: ['Car Diagnostics', 'Bike Service', 'Battery Jump-Start', 'Brake Service', 'Oil Change'],
      experience: 6,
      servicePrice: 399,
      verificationStatus: 'Approved',
      description: 'Doorstep mechanic for hatchbacks, sedans, and two-wheelers. Equipped with OBD diagnostics and genuine spare guidance.',
      completedJobs: 87,
      totalEarnings: 52100,
    },
    {
      name: 'Priya Menon',
      email: 'priya.clean@example.com',
      phone: '9811100007',
      city: 'Bengaluru',
      locality: 'HSR Layout',
      address: '27th Main, HSR Layout, Bengaluru',
      lat: 12.9116,
      lng: 77.6389,
      category: 'Cleaning',
      skills: ['Deep Home Cleaning', 'Kitchen Degreasing', 'Bathroom Sanitization', 'Sofa Cleaning', 'Eco Products'],
      experience: 5,
      servicePrice: 699,
      verificationStatus: 'Approved',
      description: 'Trusted home hygiene specialist using eco-friendly solutions and commercial steam machines for spotless results.',
      completedJobs: 155,
      totalEarnings: 124000,
    },
    {
      name: 'Deepak Joshi',
      email: 'deepak.appliance@example.com',
      phone: '9811100008',
      city: 'Delhi',
      locality: 'Saket',
      address: 'Press Enclave Road, Saket, New Delhi',
      lat: 28.5245,
      lng: 77.2066,
      category: 'Appliance Repair',
      skills: ['Washing Machine', 'Refrigerator', 'Microwave', 'RO Water Purifier', 'Geyser'],
      experience: 8,
      servicePrice: 349,
      verificationStatus: 'Pending',
      description: 'Multi-brand home appliance technician providing same-day doorstep troubleshooting and genuine replacement parts.',
      completedJobs: 42,
      totalEarnings: 21500,
    },
  ];

  const createdWorkers = [];
  for (const w of workersInput) {
    const svc = serviceMap.get(w.category);
    const user = await User.create({
      name: w.name,
      email: w.email,
      phone: w.phone,
      password: 'Password@123',
      role: 'worker',
      city: w.city,
      address: w.address,
    });
    const worker = await Worker.create({
      userId: user._id,
      category: w.category,
      categoryId: svc?._id || null,
      skills: w.skills,
      experience: w.experience,
      description: w.description,
      servicePrice: w.servicePrice,
      servicesOffered: svc
        ? [
            {
              serviceId: svc._id,
              title: `${w.category} Inspection & Repair`,
              price: w.servicePrice,
              description: svc.description,
            },
            {
              serviceId: svc._id,
              title: `${w.category} Full Maintenance Package`,
              price: Math.round(w.servicePrice * 1.8),
              description: `Comprehensive servicing and preventive checkup for ${w.category.toLowerCase()} needs.`,
            },
          ]
        : [],
      serviceLocation: {
        city: w.city,
        locality: w.locality,
        address: w.address,
        coordinates: { lat: w.lat, lng: w.lng },
        serviceAreas: [w.locality, w.city],
      },
      availability: {
        isAvailable: true,
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        startTime: '09:00',
        endTime: '19:00',
        blockedDates: [],
      },
      verificationStatus: w.verificationStatus,
      completedJobs: w.completedJobs,
      totalEarnings: w.totalEarnings,
    });
    createdWorkers.push({ user, worker, svc });
  }

  // 4. Sample bookings, reviews, messages & notifications
  const primaryCustomer = customers[0];
  const secondaryCustomer = customers[1];
  const electrician = createdWorkers[0];
  const plumber = createdWorkers[1];
  const acTech = createdWorkers[3];
  const cleaner = createdWorkers[6];

  const today = new Date();
  const fmt = (d) => d.toISOString().slice(0, 10);
  const daysAgo = (n) => fmt(new Date(today.getTime() - n * 86400000));
  const daysAhead = (n) => fmt(new Date(today.getTime() + n * 86400000));

  const booking1 = await Booking.create({
    customerId: primaryCustomer._id,
    workerId: electrician.worker._id,
    serviceId: electrician.svc._id,
    serviceName: 'Electrician Inspection & Repair',
    description: 'Living room MCB trips whenever AC and geyser run simultaneously.',
    date: daysAgo(5),
    time: '10:00',
    address: primaryCustomer.address,
    city: primaryCustomer.city,
    totalPrice: 549,
    status: 'Completed',
    paymentStatus: 'Paid',
    paymentMethod: 'DevSimulation',
    hasReview: true,
    statusHistory: [
      { status: 'Pending', updatedBy: primaryCustomer._id, note: 'Booking created' },
      { status: 'Accepted', updatedBy: electrician.user._id, note: 'Accepted by worker' },
      { status: 'In Progress', updatedBy: electrician.user._id, note: 'Started inspection' },
      { status: 'Completed', updatedBy: electrician.user._id, note: 'Replaced faulty 32A MCB' },
    ],
  });

  const booking2 = await Booking.create({
    customerId: primaryCustomer._id,
    workerId: plumber.worker._id,
    serviceId: plumber.svc._id,
    serviceName: 'Plumber Inspection & Repair',
    description: 'Kitchen sink drain pipe leaking under the cabinet.',
    date: daysAhead(2),
    time: '14:00',
    address: primaryCustomer.address,
    city: primaryCustomer.city,
    totalPrice: 249,
    status: 'Accepted',
    paymentStatus: 'Pay After Service',
    statusHistory: [
      { status: 'Pending', updatedBy: primaryCustomer._id, note: 'Booking created' },
      { status: 'Accepted', updatedBy: plumber.user._id, note: 'On schedule for afternoon slot' },
    ],
  });

  const booking3 = await Booking.create({
    customerId: secondaryCustomer._id,
    workerId: acTech.worker._id,
    serviceId: acTech.svc._id,
    serviceName: 'AC Repair Full Maintenance Package',
    description: 'Split AC not cooling well after summer; needs jet cleaning and gas check.',
    date: daysAgo(2),
    time: '11:00',
    address: secondaryCustomer.address,
    city: secondaryCustomer.city,
    totalPrice: 898,
    status: 'Completed',
    paymentStatus: 'Paid',
    paymentMethod: 'DevSimulation',
    hasReview: true,
    statusHistory: [
      { status: 'Pending', updatedBy: secondaryCustomer._id, note: 'Booking created' },
      { status: 'Completed', updatedBy: acTech.user._id, note: 'Cleaned indoor/outdoor unit and topped up gas' },
    ],
  });

  await Booking.create({
    customerId: primaryCustomer._id,
    workerId: cleaner.worker._id,
    serviceId: cleaner.svc._id,
    serviceName: 'Cleaning Inspection & Repair',
    description: '2BHK deep cleaning before family gathering this weekend.',
    date: daysAhead(4),
    time: '09:30',
    address: primaryCustomer.address,
    city: primaryCustomer.city,
    totalPrice: 1258,
    status: 'Pending',
    paymentStatus: 'Pay After Service',
    statusHistory: [
      { status: 'Pending', updatedBy: primaryCustomer._id, note: 'Booking created' },
    ],
  });

  // Reviews
  await Review.create([
    {
      customerId: primaryCustomer._id,
      workerId: electrician.worker._id,
      bookingId: booking1._id,
      rating: 5,
      comment: 'Rajesh arrived right on time, diagnosed the overloaded circuit quickly, and replaced the MCB neatly. Highly recommend!',
    },
    {
      customerId: secondaryCustomer._id,
      workerId: acTech.worker._id,
      bookingId: booking3._id,
      rating: 5,
      comment: 'Excellent AC servicing. Cooling improved immediately and no mess left behind.',
    },
  ]);

  await recalculateWorkerRating(electrician.worker._id);
  await recalculateWorkerRating(acTech.worker._id);

  // Give other approved workers realistic baseline ratings from demo bookings only where reviews exist;
  // leave unreviewed workers at 0 so averages strictly reflect real Review documents.

  // Sample conversation
  await Message.create([
    {
      senderId: primaryCustomer._id,
      receiverId: plumber.user._id,
      bookingId: booking2._id,
      message: 'Hi Vikram, will you bring spare PVC washer rings for the kitchen sink trap?',
      readStatus: true,
    },
    {
      senderId: plumber.user._id,
      receiverId: primaryCustomer._id,
      bookingId: booking2._id,
      message: 'Yes Ananya, I carry standard washer rings and Teflon tape. See you at 2:00 PM!',
      readStatus: false,
    },
  ]);

  // Welcome notifications
  await Notification.create([
    {
      userId: primaryCustomer._id,
      title: 'Booking Accepted',
      message: 'Vikram Singh accepted your plumbing booking.',
      type: 'booking',
      link: '/customer/bookings',
    },
    {
      userId: electrician.user._id,
      title: 'New 5-Star Review',
      message: 'Ananya Sharma rated your service 5 stars!',
      type: 'review',
      link: '/worker/dashboard',
    },
    {
      userId: admin._id,
      title: 'Worker Verification Pending',
      message: 'Deepak Joshi submitted a worker profile awaiting approval.',
      type: 'verification',
      link: '/admin/verify-workers',
    },
  ]);

  // Sample open complaint for admin moderation
  await Complaint.create({
    userId: secondaryCustomer._id,
    bookingId: booking3._id,
    subject: 'Clarification on invoice breakdown',
    description: 'Would appreciate an itemized receipt for the gas refill add-on.',
    status: 'Open',
  });

  return { skipped: false, servicesCount: services.length, workersCount: createdWorkers.length };
}

module.exports = { DEFAULT_SERVICES, ensureDefaultServices, seedDemoData };
