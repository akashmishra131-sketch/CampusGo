import { CampusOrder, CatalogItem, Category, HostelLocation } from '../types/campusgo';

export const CATEGORIES: Category[] = [
  'Essentials',
  'Snacks & Drinks',
  'Stationery',
  'Medicines',
  'Documents/Parcels',
];

export const HOSTEL_LOCATIONS: HostelLocation[] = [
  {
    id: 'rajpur-block-a',
    name: 'Rajpur Road Hostel Block A',
    zone: 'Rajpur Road',
    typicalMinutes: '9–12 min',
    spotPlaceholder: 'e.g. Room 204, 2nd Floor Corridor',
  },
  {
    id: 'rajpur-block-b',
    name: 'Rajpur Road Hostel Block B',
    zone: 'Rajpur Road',
    typicalMinutes: '10–13 min',
    spotPlaceholder: 'e.g. Room 112 or Main Gate Guard Desk',
  },
  {
    id: 'dgu-campus-academic',
    name: 'DGU Campus — Academic Block',
    zone: 'DGU Campus',
    typicalMinutes: '7–10 min',
    spotPlaceholder: 'e.g. Ground Floor Foyer / Canteen Steps',
  },
  {
    id: 'dgu-girls-hostel',
    name: 'DGU Girls Hostel Gate',
    zone: 'DGU Campus',
    typicalMinutes: '8–12 min',
    spotPlaceholder: 'e.g. Hostel Reception / Block C Wing',
  },
  {
    id: 'dgu-library-spot',
    name: 'DGU Library & Sports Lawn',
    zone: 'DGU Campus',
    typicalMinutes: '8–11 min',
    spotPlaceholder: 'e.g. Central Library Reading Steps',
  },
  {
    id: 'rajpur-pg-enclave',
    name: 'Rajpur Road PG Enclave (Jakhan)',
    zone: 'Rajpur Road',
    typicalMinutes: '11–14 min',
    spotPlaceholder: 'e.g. Maple Residency, Room 302',
  },
];

export const INITIAL_CATALOG: CatalogItem[] = [
  // Essentials
  {
    id: 'ess-water',
    name: 'Bisleri Mineral Water',
    category: 'Essentials',
    price: 20,
    unit: '1 Litre Bottle',
    vendor: 'DGU Tuck Shop',
    inStock: true,
  },
  {
    id: 'ess-detergent',
    name: 'Surf Excel Quick Wash Pack',
    category: 'Essentials',
    price: 30,
    unit: '3 Sachets',
    vendor: 'Rajpur Mart',
    inStock: true,
  },
  {
    id: 'ess-oral',
    name: 'Toothbrush & Colgate Kit',
    category: 'Essentials',
    price: 55,
    unit: 'Travel Combo',
    vendor: 'Rajpur Mart',
    inStock: true,
  },
  {
    id: 'ess-umbrella',
    name: 'Compact Rain Poncho',
    category: 'Essentials',
    price: 95,
    unit: '1 Reusable Pack',
    vendor: 'DGU Tuck Shop',
    inStock: true,
  },

  // Snacks & Drinks
  {
    id: 'snk-maggi',
    name: 'Maggi Masala Cup Noodles',
    category: 'Snacks & Drinks',
    price: 45,
    unit: '70g Hot Cup',
    vendor: 'DGU Night Canteen',
    inStock: true,
  },
  {
    id: 'snk-coffee',
    name: 'Nescafe Iced Latte Can',
    category: 'Snacks & Drinks',
    price: 50,
    unit: '180ml Chilled',
    vendor: 'DGU Night Canteen',
    inStock: true,
  },
  {
    id: 'snk-lays',
    name: 'Lay’s Classic Salted & Pepsi',
    category: 'Snacks & Drinks',
    price: 60,
    unit: '50g + 250ml Combo',
    vendor: 'Rajpur Mart',
    inStock: true,
  },
  {
    id: 'snk-protein',
    name: 'Yoga Bar Peanut Protein Bar',
    category: 'Snacks & Drinks',
    price: 65,
    unit: '50g Bar',
    vendor: 'Rajpur Mart',
    inStock: true,
  },

  // Stationery
  {
    id: 'stn-notebook',
    name: 'Classmate A4 Spiral Register',
    category: 'Stationery',
    price: 75,
    unit: '180 Pages Ruled',
    vendor: 'Campus Print & Book',
    inStock: true,
  },
  {
    id: 'stn-pens',
    name: 'Pilot V5 Blue Gel Pen Set',
    category: 'Stationery',
    price: 110,
    unit: 'Pack of 2',
    vendor: 'Campus Print & Book',
    inStock: true,
  },
  {
    id: 'stn-sticky',
    name: '3M Exam Highlighter & Sticky Notes',
    category: 'Stationery',
    price: 65,
    unit: 'Combo Pack',
    vendor: 'Campus Print & Book',
    inStock: true,
  },

  // Medicines
  {
    id: 'med-dolo',
    name: 'Dolo 650 / Paracetamol Strip',
    category: 'Medicines',
    price: 34,
    unit: '15 Tablets Strip',
    vendor: 'Rajpur Medicos',
    inStock: true,
  },
  {
    id: 'med-ors',
    name: 'Electral ORS Hydration Pack',
    category: 'Medicines',
    price: 24,
    unit: '21.8g Sachet',
    vendor: 'Rajpur Medicos',
    inStock: true,
  },
  {
    id: 'med-bandaid',
    name: 'Band-Aid & Antiseptic Wipes',
    category: 'Medicines',
    price: 40,
    unit: '10 Strips + 4 Wipes',
    vendor: 'Rajpur Medicos',
    inStock: true,
  },

  // Documents/Parcels
  {
    id: 'doc-print',
    name: 'B&W Printout + Spiral Binding',
    category: 'Documents/Parcels',
    price: 55,
    unit: 'Up to 20 Pages',
    vendor: 'Campus Print & Book',
    inStock: true,
  },
  {
    id: 'doc-parcel',
    name: 'Main Gate Courier / Swiggy Pickup',
    category: 'Documents/Parcels',
    price: 25,
    unit: 'Runner Gate Handoff',
    vendor: 'DGU Main Gate Desk',
    inStock: true,
  },
  {
    id: 'doc-folder',
    name: 'A4 Clear Assignment Folder',
    category: 'Documents/Parcels',
    price: 35,
    unit: '2 Folders',
    vendor: 'Campus Print & Book',
    inStock: true,
  },
];

export function createInitialOrders(
  referenceNow: number = Date.now(),
  ownerUid: string = 'seed-user'
): CampusOrder[] {
  const min = 60 * 1000;
  const tag = ownerUid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || 'DEMO';
  const makeId = (num: number) => `CG-${tag}-${num}`;

  return [
    // Active Order 1: Out to Hostel (10 mins elapsed)
    {
      id: makeId(1041),
      ownerUid,
      studentName: 'Aarav Sharma',
      studentPhone: '9837011204',
      locationId: 'rajpur-block-a',
      locationName: 'Rajpur Road Hostel Block A',
      spotDetail: 'Room 204, 2nd Floor',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'snk-maggi',
          name: 'Maggi Masala Cup Noodles',
          unit: '70g Hot Cup',
          price: 45,
          quantity: 2,
          category: 'Snacks & Drinks',
        },
        {
          itemId: 'snk-coffee',
          name: 'Nescafe Iced Latte Can',
          unit: '180ml Chilled',
          price: 50,
          quantity: 1,
          category: 'Snacks & Drinks',
        },
      ],
      subtotal: 140,
      deliveryFee: 10,
      total: 150,
      status: 'Out to Hostel',
      runnerName: 'Rohan Bisht',
      timestamps: {
        orderedAt: referenceNow - 10 * min,
        pickedUpAt: referenceNow - 6 * min,
        outToHostelAt: referenceNow - 3 * min,
      },
    },

    // Active Order 2: Picked Up (6 mins elapsed)
    {
      id: makeId(1040),
      ownerUid,
      studentName: 'Priya Rawat',
      studentPhone: '9756044812',
      locationId: 'dgu-girls-hostel',
      locationName: 'DGU Girls Hostel Gate',
      spotDetail: 'Reception Guard Desk',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'med-dolo',
          name: 'Dolo 650 / Paracetamol Strip',
          unit: '15 Tablets Strip',
          price: 34,
          quantity: 1,
          category: 'Medicines',
        },
        {
          itemId: 'med-ors',
          name: 'Electral ORS Hydration Pack',
          unit: '21.8g Sachet',
          price: 24,
          quantity: 2,
          category: 'Medicines',
        },
      ],
      subtotal: 82,
      deliveryFee: 10,
      total: 92,
      status: 'Picked Up',
      runnerName: 'Vikram Joshi',
      timestamps: {
        orderedAt: referenceNow - 6 * min,
        pickedUpAt: referenceNow - 2 * min,
      },
    },

    // Active Order 3: Pending Pickup (2 mins elapsed)
    {
      id: makeId(1039),
      ownerUid,
      studentName: 'Kabir Negi',
      studentPhone: '9897123409',
      locationId: 'dgu-campus-academic',
      locationName: 'DGU Campus — Academic Block',
      spotDetail: 'Ground Floor Foyer near Staircase',
      paymentMethod: 'Cash',
      items: [
        {
          itemId: 'doc-print',
          name: 'B&W Printout + Spiral Binding',
          unit: 'Up to 20 Pages',
          price: 55,
          quantity: 1,
          category: 'Documents/Parcels',
        },
        {
          itemId: 'stn-pens',
          name: 'Pilot V5 Blue Gel Pen Set',
          unit: 'Pack of 2',
          price: 110,
          quantity: 1,
          category: 'Stationery',
        },
      ],
      subtotal: 165,
      deliveryFee: 10,
      total: 175,
      status: 'Pending Pickup',
      runnerName: 'Awaiting Runner',
      timestamps: {
        orderedAt: referenceNow - 2 * min,
      },
    },

    // Delivered Order awaiting student doorstep confirmation (11 mins)
    {
      id: makeId(1038),
      ownerUid,
      studentName: 'Ananya Verma',
      studentPhone: '9634098711',
      locationId: 'rajpur-block-b',
      locationName: 'Rajpur Road Hostel Block B',
      spotDetail: 'Room 108',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'ess-water',
          name: 'Bisleri Mineral Water',
          unit: '1 Litre Bottle',
          price: 20,
          quantity: 2,
          category: 'Essentials',
        },
        {
          itemId: 'snk-protein',
          name: 'Yoga Bar Peanut Protein Bar',
          unit: '50g Bar',
          price: 65,
          quantity: 1,
          category: 'Snacks & Drinks',
        },
      ],
      subtotal: 105,
      deliveryFee: 10,
      total: 115,
      status: 'Delivered',
      runnerName: 'Rohan Bisht',
      timestamps: {
        orderedAt: referenceNow - 26 * min,
        pickedUpAt: referenceNow - 22 * min,
        outToHostelAt: referenceNow - 19 * min,
        deliveredAt: referenceNow - 15 * min, // 11 min total
      },
    },

    // Confirmed Delivered #1 (Repeat customer: Aarav Sharma) - 9 min
    {
      id: makeId(1037),
      ownerUid,
      studentName: 'Aarav Sharma',
      studentPhone: '9837011204',
      locationId: 'rajpur-block-a',
      locationName: 'Rajpur Road Hostel Block A',
      spotDetail: 'Room 204',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'doc-parcel',
          name: 'Main Gate Courier / Swiggy Pickup',
          unit: 'Runner Gate Handoff',
          price: 25,
          quantity: 1,
          category: 'Documents/Parcels',
        },
      ],
      subtotal: 25,
      deliveryFee: 10,
      total: 35,
      status: 'Delivered',
      runnerName: 'Vikram Joshi',
      timestamps: {
        orderedAt: referenceNow - 70 * min,
        pickedUpAt: referenceNow - 67 * min,
        outToHostelAt: referenceNow - 64 * min,
        deliveredAt: referenceNow - 61 * min, // 9 min
      },
      feedback: {
        confirmedAt: referenceNow - 59 * min,
        rating: 5,
        note: 'Saved me a walk to the main gate during lab hours!',
      },
    },

    // Confirmed Delivered #2 (Repeat customer: Priya Rawat) - 12 min
    {
      id: makeId(1036),
      ownerUid,
      studentName: 'Priya Rawat',
      studentPhone: '9756044812',
      locationId: 'dgu-girls-hostel',
      locationName: 'DGU Girls Hostel Gate',
      spotDetail: 'Block C Reception',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'stn-notebook',
          name: 'Classmate A4 Spiral Register',
          unit: '180 Pages Ruled',
          price: 75,
          quantity: 2,
          category: 'Stationery',
        },
      ],
      subtotal: 150,
      deliveryFee: 10,
      total: 160,
      status: 'Delivered',
      runnerName: 'Rohan Bisht',
      timestamps: {
        orderedAt: referenceNow - 110 * min,
        pickedUpAt: referenceNow - 106 * min,
        outToHostelAt: referenceNow - 101 * min,
        deliveredAt: referenceNow - 98 * min, // 12 min
      },
      feedback: {
        confirmedAt: referenceNow - 95 * min,
        rating: 5,
        note: 'Arrived right before 9 AM lecture started.',
      },
    },

    // Confirmed Delivered #3 (Repeat customer: Kabir Negi) - 13 min
    {
      id: makeId(1035),
      ownerUid,
      studentName: 'Kabir Negi',
      studentPhone: '9897123409',
      locationId: 'dgu-library-spot',
      locationName: 'DGU Library & Sports Lawn',
      spotDetail: 'Library Steps',
      paymentMethod: 'Cash',
      items: [
        {
          itemId: 'snk-lays',
          name: 'Lay’s Classic Salted & Pepsi',
          unit: '50g + 250ml Combo',
          price: 60,
          quantity: 2,
          category: 'Snacks & Drinks',
        },
      ],
      subtotal: 120,
      deliveryFee: 10,
      total: 130,
      status: 'Delivered',
      runnerName: 'Aman Thapa',
      timestamps: {
        orderedAt: referenceNow - 160 * min,
        pickedUpAt: referenceNow - 156 * min,
        outToHostelAt: referenceNow - 151 * min,
        deliveredAt: referenceNow - 147 * min, // 13 min
      },
      feedback: {
        confirmedAt: referenceNow - 145 * min,
        rating: 4,
        note: 'Cold Pepsi and quick handoff near library.',
      },
    },

    // Confirmed Delivered #4 - 10 min
    {
      id: makeId(1034),
      ownerUid,
      studentName: 'Riya Chauhan',
      studentPhone: '9917205541',
      locationId: 'rajpur-pg-enclave',
      locationName: 'Rajpur Road PG Enclave (Jakhan)',
      spotDetail: 'Pineview PG, Room 104',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'ess-detergent',
          name: 'Surf Excel Quick Wash Pack',
          unit: '3 Sachets',
          price: 30,
          quantity: 1,
          category: 'Essentials',
        },
        {
          itemId: 'ess-oral',
          name: 'Toothbrush & Colgate Kit',
          unit: 'Travel Combo',
          price: 55,
          quantity: 1,
          category: 'Essentials',
        },
      ],
      subtotal: 85,
      deliveryFee: 10,
      total: 95,
      status: 'Delivered',
      runnerName: 'Vikram Joshi',
      timestamps: {
        orderedAt: referenceNow - 220 * min,
        pickedUpAt: referenceNow - 217 * min,
        outToHostelAt: referenceNow - 213 * min,
        deliveredAt: referenceNow - 210 * min, // 10 min
      },
      feedback: {
        confirmedAt: referenceNow - 208 * min,
        rating: 5,
        note: 'Super convenient for PG essentials.',
      },
    },

    // Confirmed Delivered #5 - 17 min (Over 15m SLA for realistic demo metrics)
    {
      id: makeId(1033),
      ownerUid,
      studentName: 'Siddharth Bhatt',
      studentPhone: '9412033491',
      locationId: 'rajpur-pg-enclave',
      locationName: 'Rajpur Road PG Enclave (Jakhan)',
      spotDetail: 'Oakwood PG Gate',
      paymentMethod: 'Cash',
      items: [
        {
          itemId: 'med-bandaid',
          name: 'Band-Aid & Antiseptic Wipes',
          unit: '10 Strips + 4 Wipes',
          price: 40,
          quantity: 1,
          category: 'Medicines',
        },
      ],
      subtotal: 40,
      deliveryFee: 10,
      total: 50,
      status: 'Delivered',
      runnerName: 'Aman Thapa',
      timestamps: {
        orderedAt: referenceNow - 290 * min,
        pickedUpAt: referenceNow - 284 * min,
        outToHostelAt: referenceNow - 278 * min,
        deliveredAt: referenceNow - 273 * min, // 17 min
      },
      feedback: {
        confirmedAt: referenceNow - 270 * min,
        rating: 4,
        note: 'Took 17 min due to Rajpur Road rain, runner kept it dry.',
      },
    },

    // Confirmed Delivered #6 - 8 min
    {
      id: makeId(1032),
      ownerUid,
      studentName: 'Meera Bisht',
      studentPhone: '9837440018',
      locationId: 'dgu-campus-academic',
      locationName: 'DGU Campus — Academic Block',
      spotDetail: 'MBA Seminar Hall Entrance',
      paymentMethod: 'UPI',
      items: [
        {
          itemId: 'doc-folder',
          name: 'A4 Clear Assignment Folder',
          unit: '2 Folders',
          price: 35,
          quantity: 1,
          category: 'Documents/Parcels',
        },
        {
          itemId: 'stn-sticky',
          name: '3M Exam Highlighter & Sticky Notes',
          unit: 'Combo Pack',
          price: 65,
          quantity: 1,
          category: 'Stationery',
        },
      ],
      subtotal: 100,
      deliveryFee: 10,
      total: 110,
      status: 'Delivered',
      runnerName: 'Rohan Bisht',
      timestamps: {
        orderedAt: referenceNow - 350 * min,
        pickedUpAt: referenceNow - 347 * min,
        outToHostelAt: referenceNow - 344 * min,
        deliveredAt: referenceNow - 342 * min, // 8 min
      },
      feedback: {
        confirmedAt: referenceNow - 340 * min,
        rating: 5,
        note: '8 minutes flat! Lifesaver before presentation.',
      },
    },
  ];
}
