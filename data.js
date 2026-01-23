// Dummy Data for Train Booking System 

export const stations = [
  "Mumbai Central", "Delhi", "Bangalore", "Chennai", "Kolkata",
  "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow",
  "Kanpur", "Nagpur", "Indore", "Bhopal", "Patna",
  "Vadodara", "Agra", "Varanasi", "Surat", "Nashik"
];

export const trains = [
  {
    id: "T001",
    number: "12951",
    name: "Mumbai Rajdhani",
    from: "Mumbai Central",
    to: "Delhi",
    departure: "16:35",
    arrival: "08:35",
    duration: 16,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "1A": { available: 18, fare: 3500, totalSeats: 18 },
      "2A": { available: 54, fare: 2200, totalSeats: 54 },
      "3A": { available: 64, fare: 1600, totalSeats: 64 }
    },
    route: [
      { station: "Mumbai Central", arrival: "Start", departure: "16:35", platform: 1 },
      { station: "Vadodara", arrival: "20:15", departure: "20:20", platform: 3 },
      { station: "Ahmedabad", arrival: "22:05", departure: "22:10", platform: 5 },
      { station: "Jaipur", arrival: "03:20", departure: "03:25", platform: 2 },
      { station: "Delhi", arrival: "08:35", departure: "End", platform: 16 }
    ]
  },
  {
    id: "T002",
    number: "12301",
    name: "Howrah Rajdhani",
    from: "Kolkata",
    to: "Delhi",
    departure: "17:00",
    arrival: "10:35",
    duration: 17,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "1A": { available: 15, fare: 3200, totalSeats: 15 },
      "2A": { available: 48, fare: 2000, totalSeats: 48 },
      "3A": { available: 60, fare: 1500, totalSeats: 60 }
    },
    route: [
      { station: "Kolkata", arrival: "Start", departure: "17:00", platform: 9 },
      { station: "Patna", arrival: "23:40", departure: "23:45", platform: 4 },
      { station: "Kanpur", arrival: "05:15", departure: "05:20", platform: 6 },
      { station: "Delhi", arrival: "10:05", departure: "End", platform: 14 }
    ]
  },
  {
    id: "T003",
    number: "12009",
    name: "Shatabdi Express",
    from: "Mumbai Central",
    to: "Ahmedabad",
    departure: "06:25",
    arrival: "13:35",
    duration: 7,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "2S": { available: 120, fare: 600, totalSeats: 120 },
      "CC": { available: 78, fare: 1200, totalSeats: 78 }
    },
    route: [
      { station: "Mumbai Central", arrival: "Start", departure: "06:25", platform: 2 },
      { station: "Surat", arrival: "10:15", departure: "10:20", platform: 1 },
      { station: "Vadodara", arrival: "12:05", departure: "12:10", platform: 4 },
      { station: "Ahmedabad", arrival: "13:35", departure: "End", platform: 7 },
    ]
  },
  {
    id: "T004",
    number: "12430",
    name: "Lucknow Express",
    from: "Delhi",
    to: "Lucknow",
    departure: "22:15",
    arrival: "06:10",
    duration: 8,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "1A": { available: 10, fare: 1800, totalSeats: 10 },
      "2A": { available: 40, fare: 1200, totalSeats: 40 },
      "3A": { available: 50, fare: 900, totalSeats: 50 },
      "SL": { available: 200, fare: 450, totalSeats: 200 },
    },
    route: [
      { station: "Delhi", arrival: "Start", departure: "22:15", platform: 11 },
      { station: "Kanpur", arrival: "03:25", departure: "03:30", platform: 3 },
      { station: "Lucknow", arrival: "06:10", departure: "End", platform: 5 },
    ]
  },
  {
    id: "T005",
    number: "12627",
    name: "Karnataka Express",
    from: "Bangalore",
    to: "Delhi",
    departure: "20:15",
    arrival: "04:50",
    duration: 32.5,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "2A": { available: 45, fare: 2800, totalSeats: 45 },
      "3A": { available: 55, fare: 2000, totalSeats: 55 },
      "SL": { available: 180, fare: 1000, totalSeats: 180 }
    },
    route: [
      { station: "Bangalore", arrival: "Start", departure: "20:15", platform: 8 },
      { station: "Hyderabad", arrival: "06:30", departure: "06:40", platform: 2 },
      { station: "Nagpur", arrival: "16:25", departure: "16:35", platform: 4 },
      { station: "Bhopal", arrival: "23:10", departure: "23:15", platform: 6 },
      { station: "Delhi", arrival: "04:50", departure: "End", platform: 12 }
    ]
  },
  {
    id: "T006",
    number: "12860",
    name: "Gitanjali Express",
    from: "Mumbai Central",
    to: "Kolkata",
    departure: "06:30",
    arrival: "11:50",
    duration: 29,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "2A": { available: 42, fare: 2600, totalSeats: 42 },
      "3A": { available: 58, fare: 1900, totalSeats: 58 },
      "SL": { available: 170, fare: 950, totalSeats: 170 }
    },
    route: [
      { station: "Mumbai Central", arrival: "Start", departure: "06:30", platform: 4 },
      { station: "Nagpur", arrival: "19:45", departure: "19:55", platform: 3 },
      { station: "Patna", arrival: "06:20", departure: "06:30", platform: 5 },
      { station: "Kolkata", arrival: "11:50", departure: "End", platform: 10 }
    ]
  },
  {
    id: "T007",
    number: "12723",
    name: "Telangana Express",
    from: "Hyderabad",
    to: "Delhi",
    departure: "17:40",
    arrival: "13:05",
    duration: 19.5,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "2A": { available: 38, fare: 2400, totalSeats: 38 },
      "3A": { available: 52, fare: 1700, totalSeats: 52 },
      "SL": { available: 160, fare: 850, totalSeats: 160 },
    },
    route: [
      { station: "Hyderabad", arrival: "Start", departure: "17:40", platform: 7 },
      { station: "Nagpur", arrival: "03:15", departure: "03:25", platform: 2 },
      { station: "Bhopal", arrival: "10:05", departure: "10:10", platform: 4 },
      { station: "Delhi", arrival: "13:05", departure: "End", platform: 15 },
    ]
  },
  {
    id: "T008",
    number: "12617",
    name: "Mangala Express",
    from: "Bangalore",
    to: "Delhi",
    departure: "21:40",
    arrival: "06:00",
    duration: 32,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "2A": { available: 40, fare: 2700, totalSeats: 40 },
      "3A": { available: 56, fare: 1950, totalSeats: 56 },
      "SL": { available: 175, fare: 980, totalSeats: 175 },
    },
    route: [
      { station: "Bangalore", arrival: "Start", departure: "21:40", platform: 6 },
      { station: "Pune", arrival: "10:25", departure: "10:35", platform: 5 },
      { station: "Nagpur", arrival: "20:15", departure: "20:25", platform: 3 },
      { station: "Bhopal", arrival: "03:40", departure: "03:45", platform: 2 },
      { station: "Delhi", arrival: "06:00", departure: "End", platform: 13 },
    ]
  },
  {
    id: "T009",
    number: "12259",
    name: "Duronto Express",
    from: "Sealdah",
    to: "New Delhi",
    departure: "16:50",
    arrival: '10:50',
    duration: 17,
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    classes: {
      "1A": { available: 20, fare: 3500, totalSeats: 54},
      "2A": { available: 25, fare: 2700, totalSeats: 54},
      "3A": { available: 15, fare: 1950, totalSeats: 54},
      "SL": { available: 350, fare: 980, totalSeats: 504},
      "H1": { available: 20, fare: 4000, totalSeats: 26}
    },
    route: [
      { station: '', arrival: "", departure: "", platform:  ''}
    ]
  },
  {
    id: "T010",
    number: "12423",
    name: "Dibrugrah Rajdhani",
    from: "Dibrugarh",
    to: "New Delhi",
    departure: "19:55",
    arrival: '01:38',
    duration: 41.43,
    days: ["Tue", "Wed", "Thu", "Sat", "Sun"],
    classes: {
      "1A": { available: 20, fare: 3500, totalSeats: 54},
      "2A": { available: 25, fare: 2700, totalSeats: 54},
      "3A": { available: 15, fare: 1950, totalSeats: 54},
      "SL": { available: 350, fare: 980, totalSeats: 504},
      "H1": { available: 20, fare: 4000, totalSeats: 26}
    },
    route: [
      { station: '', arrival: "", departure: "", platform:  ''}
    ]
  }
];

export const users = [
  {
    id: "U001",
    name: "Admin User",
    email: "admin@demo.com",
    password: "admin123",
    phone: "9876543211",
    role: "admin",
    bookings: 0,
    joined: "2024-09-01"
  },
  {
    id: "U002",
    name: "Demo User",
    email: "user@demo.com",
    password: "password123",
    phone: "9876543210",
    role: "user",
    bookings: 1,
    joined: "2024-08-15"
  },
  {
    id: "U003",
    name: "Shivani",
    email: "shivani@demo.com",
    password: "shivani123",
    phone: "+91 9876543209",
    role: "user",
    bookings: 2,
    joined: "2025-04-15"
  },
  {
    id: "U004",
    name: "Rahul Kumar",
    email: "rahul@demo.com",
    password: "password123",
    phone: "+91 9876543210",
    role: "user",
    bookings: 5,
    joined: "2025-06-01"
  },
  {
    id: "U005",
    name: "Anchal Kumari",
    email: "anchal@demo.com",
    password: "anchal123",
    phone: "+91 9876543211",
    role: "user",
    bookings: 3,
    joined: "2025-07-20"
  },
  {
    id: "U006",
    name: "Amit Kumar",
    email: "amit@demo.com",
    password: "amit123",
    phone: "+91 9876543212",
    role: "user",
    bookings: 7,
    joined: "2025-05-10"
  },
  {
    id: "U007",
    name: "Sneha Patel",
    email: "sneha@demo.com",
    password: "sneha123",
    phone: "+91 9876543213",
    role: "user",
    bookings: 2,
    joined: "2025-08-05"
  },
  {
    id: "U008",
    name: "Vikram Reddy",
    email: "vikram@demo.com",
    password: "vikram123",
    phone: "+91 9876543214",
    role: "user",
    bookings: 4,
    joined: "2025-09-12"
  }
];

export const bookings = [
  {
    id: "B001",
    pnr: "2847561230",
    userId: "U001",
    trainId: "T001",
    trainNumber: "12951",
    trainName: "Mumbai Rajdhani",
    from: "Mumbai Central",
    to: "Delhi",
    date: "2024-12-15",
    departure: "16:35",
    arrival: "08:35",
    passengers: [
      {
        name: "Demo User",
        age: 30,
        gender: "Male"
      }
    ],
    class: "2A",
    seats: ["2A-45"],
    seatIndices: [44],
    seatCount: 1,
    fare: 2200,
    status: "confirmed",
    bookingDate: "2024-11-20T10:30:00"
  },
  {
    id: "B002",
    pnr: "2801062025",
    userId: "U004",
    trainId: "T001",
    trainNumber: "12951",
    trainName: "Mumbai Rajdhani",
    from: "Mumbai Central",
    to: "Delhi",
    date: "2025-06-15",
    departure: "16:35",
    arrival: "08:35",
    passengers: [
      {
        name: "Rahul Kumar",
        age: 25,
        gender: "Male"
      }
    ],
    class: "2A",
    seats: ["2A-47", "2A-48"],
    seatIndices: [44],
    seatCount: 2,
    fare: 4400,
    status: "confirmed",
    bookingDate: "2025-06-01T10:30:00"
  },
  {
    id: "B003",
    pnr: "2820072025",
    userId: "U001",
    trainId: "T002",
    trainNumber: "12301",
    trainName: "Howrah Rajdhani",
    from: "Kolkata",
    to: "Delhi",
    date: "2025-08-05",
    departure: "17:00",
    arrival: "10:35",
    passengers: [
      {
        name: "Anchal Kumari",
        age: 26,
        gender: "Female"
      }
    ],
    class: "2A",
    seats: ["2A-45"],
    seatIndices: [44],
    seatCount: 1,
    fare: 2200,
    status: "confirmed",
    bookingDate: "2025-07-20T08:30:45"
  },
  {
    id: "B004",
    pnr: "2810052025",
    userId: "U006",
    trainId: "T001",
    trainNumber: "12951",
    trainName: "Mumbai Rajdhani",
    from: "Mumbai Central",
    to: "Delhi",
    date: "2025-05-15",
    departure: "16:35",
    arrival: "08:35",
    passengers: [
      {
        name: "Amit Kumar",
        age: 34,
        gender: "Male"
      }
    ],
    class: "2A",
    seats: ["2A-45", "2A-46", "2A-47"],
    seatIndices: [44],
    seatCount: 3,
    fare: 6600,
    status: "pending",
    bookingDate: "2025-05-10T13:30:00"
  },
  {
    id: "B005",
    pnr: "2805082025",
    userId: "U007",
    trainId: "T009",
    trainNumber: "12259",
    trainName: "Duronto Express",
    from: "Sealdah",
    to: "New Delhi",
    date: "2025-09-05",
    departure: "16:50",
    arrival: "10:50",
    passengers: [
      {
        name: "Sneha Patel",
        age: 24,
        gender: "Female"
      }
    ],
    class: "2A",
    seats: ["2A-45", "2A-46"],
    seatIndices: [44],
    seatCount: 2,
    fare: 4400,
    status: "confirmed",
    bookingDate: "2025-08-05T20:30:00"
  },
  {
    id: "B006",
    pnr: "2812092025",
    userId: "U008",
    trainId: "T010",
    trainNumber: "12423",
    trainName: "Dibrugarh Rajhdhani",
    from: "Dibrugarh",
    to: "New Delhi",
    date: "2025-09-28",
    departure: "19:55",
    arrival: "01:38",
    passengers: [
      {
        name: "Vikram Reddy",
        age: 30,
        gender: "Male"
      }
    ],
    class: "2A",
    seats: ["2A-45"],
    seatIndices: [44],
    seatCount: 1,
    fare: 2200,
    status: "cancelled",
    bookingDate: "2025-09-12T10:30:00"
  }
];

export const coupons = [
  {
    id: 'C001',
    code: 'WELCOME10',
    discount: '10',
    description: "10% 0ff on New Users",
    expiryDate: '2026-12-31',
    maxUses: 100,
    currentUses: 15,
    active: true
  },
  {
    id: 'C002',
    code: 'SAVE20',
    discount: '20',
    description: "20% off on all bookings",
    expiryDate: '2026-06-30',
    maxUses: 50,
    currentUses: 8,
    active: true
  },
  {
    id: 'C003',
    code: 'First50',
    discount: '50',
    description: "50% off for first-time users",
    expiryDate: '2026-02-28',
    maxUses: 50,
    currentUses: 32,
    active: true
  },
  {
    id: 'C004',
    code: 'Winter30',
    discount: '30',
    description: "30% off on Winter special",
    expiryDate: '2026-01-31',
    maxUses: 200,
    currentUses: 156,
    active: true
  }
]

// Initialize localStorage with dummy data if not exists

export function initializeData(){
  if(!localStorage.getItem('railbook_trains')){
    localStorage.setItem('railbook_trains', JSON.stringify(trains));
  }
  if(!localStorage.getItem('railbook_users')){
    localStorage.setItem('railbook_users', JSON.stringify(users));
  }
  if(!localStorage.getItem('railbook_bookings')){
    localStorage.setItem('railbook_bookings', JSON.stringify(bookings));
  }
  if(!localStorage.getItem('railbook_coupons')){
    localStorage.setItem('railbook_coupons', JSON.stringify(coupons));
  }
}

// Helper functions to get data from localStorage

export function getTrains(){
  return JSON.parse(localStorage.getItem('railbook_trains') || '[]');
}

export function getUsers(){
  return JSON.parse(localStorage.getItem('railbook_users') || '[]');
}

export function getBookings(){
  return JSON.parse(localStorage.getItem('railbook_bookings') || '[]');
}

export function getCoupons(){
  return JSON.parse(localStorage.getItem('railbook_coupons') || '[]');
}

export function saveTrains(data){
  localStorage.setItem('railbook_trains', JSON.stringify(data));
}

export function saveUsers(data){
  localStorage.setItem('railbook_users', JSON.stringify(data));
}

export function saveBookings(data){
  localStorage.setItem('railbook_bookings', JSON.stringify(data));
}

export function saveCoupons(coupons){
  localStorage.setItem('railbook_coupons', JSON.stringify(coupons));
}

export function getCurrentUser(){
  return JSON.parse(localStorage.getItem('railbook_currentUser') || 'null');
}

export function setCurrentUser(user){
  if(user){
    localStorage.setItem('railbook_currentUser', JSON.stringify(user));
  } else{
    localStorage.removeItem('railbook_currentUser');
  }
}

export function generatePNR(){
  return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

export function generateBookingId(){
  const bookings = getBookings();
  return `B${String(bookings.length + 1).padStart(3, '0')}`;
}

export function generateCouponId(){
  const coupons = getCoupons();
  return `C${String(coupons.length + 1).padStart(3, '0')}`;
}

export function getWeeklyBookings(){
  const bookings = getBookings();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const counts = Array(7).fill(0);

  bookings.forEach(b => {
    const day = new Date(b.bookingDate).getDay();
    counts[day]++;
  });

  return{
    labels: days,
    data: counts
  };
}

export function getMostBookedTrains(){
  const bookings = getBookings();
  const map = {};

  bookings.forEach(b => {
    map[b.trainName] =(map[b.trainName] || 0) + 1;
  });

  return Object.entries(map)
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count);
}

export function validateCoupon(code){
  const coupons = getCoupons();
  const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase());

  if(!coupon) return {valid: false, message: 'Invalid Coupon'};
  if(!coupon.active) return {valid: false, message: 'Coupon inactive'};
  if(coupon.currentUses >= coupon.maxUses) return {valid: false, message: 'Coupon limit reached'};
  if(new Date(coupon.expiryDate) < new Date()) return {valid: false, message: 'Coupon expired'};

  return {valid: true, coupon};
}

export function applyCoupon(couponCode){
  const result = validateCoupon(couponCode);
  if(!result.valid){
    return result;
  }

  const coupons = getCoupons();
  const couponIndex = coupons.findIndex(c => c.code === result.coupon.code);
  coupons[couponIndex].currentUses++;
  saveCoupons(coupons);

  return { valid: true, discount: result.coupon.discount };
}