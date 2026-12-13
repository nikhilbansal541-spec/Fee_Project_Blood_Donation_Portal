const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const BLOOD_COMPONENTS = [
  "Whole Blood",
  "Red Cells (PRBC)",
  "Platelets (SDP)",
  "Plasma (FFP)"
];
const INITIAL_DONORS = [
  {
    id: "DON-1",
    name: "Rahul Sharma",
    bloodGroup: "O+",
    city: "Chandigarh",
    phone: "+91 98765 43210",
    available: true,
    donationsCount: 6,
    verified: true,
    lastDonated: "4 months ago"
  },
  {
    id: "DON-2",
    name: "Priya Singh",
    bloodGroup: "A+",
    city: "Patiala",
    phone: "+91 98142 11223",
    available: true,
    donationsCount: 4,
    verified: true,
    lastDonated: "5 months ago"
  },
  {
    id: "DON-3",
    name: "Aman Verma",
    bloodGroup: "B+",
    city: "Mohali",
    phone: "+91 98720 44556",
    available: true,
    donationsCount: 8,
    verified: true,
    lastDonated: "3 months ago"
  },
  {
    id: "DON-4",
    name: "Simran Kaur",
    bloodGroup: "AB+",
    city: "Rajpura",
    phone: "+91 97810 66778",
    available: true,
    donationsCount: 3,
    verified: true,
    lastDonated: "6 months ago"
  },
  {
    id: "DON-5",
    name: "Arjun Mehta",
    bloodGroup: "O-",
    city: "Chandigarh",
    phone: "+91 98880 33445",
    available: true,
    donationsCount: 11,
    verified: true,
    lastDonated: "4 months ago"
  },
  {
    id: "DON-6",
    name: "Neha Gupta",
    bloodGroup: "B-",
    city: "Ludhiana",
    phone: "+91 99150 22334",
    available: true,
    donationsCount: 5,
    verified: true,
    lastDonated: "5 months ago"
  },
  {
    id: "DON-7",
    name: "Harpreet Gill",
    bloodGroup: "A-",
    city: "Mohali",
    phone: "+91 98155 77889",
    available: true,
    donationsCount: 7,
    verified: true,
    lastDonated: "4 months ago"
  },
  {
    id: "DON-8",
    name: "Ananya Joshi",
    bloodGroup: "AB-",
    city: "Chandigarh",
    phone: "+91 98761 99001",
    available: false,
    donationsCount: 2,
    verified: true,
    lastDonated: "3 weeks ago"
  }
];
const INITIAL_REQUESTS = [
  {
    id: "REQ-4091",
    patientName: "Kavita Devi",
    bloodGroup: "O+",
    component: "Red Cells (PRBC)",
    units: 2,
    hospital: "Civil Hospital, Sector 16",
    city: "Chandigarh",
    phone: "+91 98765 43210",
    urgency: "Critical",
    timestamp: "18 mins ago",
    status: "en_route",
    matchedDonorsCount: 3
  },
  {
    id: "REQ-4088",
    patientName: "Sukhbir Singh",
    bloodGroup: "B+",
    component: "Platelets (SDP)",
    units: 1,
    hospital: "Fortis Medical Centre",
    city: "Mohali",
    phone: "+91 98140 55432",
    urgency: "Urgent",
    timestamp: "1 hour ago",
    status: "donors_notified",
    matchedDonorsCount: 4
  }
];
const INITIAL_CAMPS = [
  {
    id: "CAMP-1",
    title: "City Red Cross Blood Drive",
    organizer: "Indian Red Cross Society",
    address: "Sector 16 Community Center, Chandigarh",
    city: "Chandigarh",
    date: "Oct 25, 2026",
    timeRange: "9:00 AM - 4:00 PM",
    countdownLabel: "City Camp: 2 Days Left",
    totalSlots: 100,
    bookedSlots: 64,
    coordinates: { top: "34%", left: "26%" }
  },
  {
    id: "CAMP-2",
    title: "Mohali Health Drive",
    organizer: "Rotary Blood Bank Mohali",
    address: "Phase 7 Rotary Bhavan, Mohali",
    city: "Mohali",
    date: "Oct 26, 2026",
    timeRange: "9:30 AM - 3:30 PM",
    countdownLabel: "Mohali Camp: Active",
    totalSlots: 80,
    bookedSlots: 52,
    coordinates: { top: "68%", left: "54%" }
  },
  {
    id: "CAMP-3",
    title: "Panjab University Youth Drive",
    organizer: "NSS & Youth Red Cross Unit",
    address: "Sector 14 Student Centre, Chandigarh",
    city: "Chandigarh",
    date: "Oct 27, 2026",
    timeRange: "10:00 AM - 4:30 PM",
    countdownLabel: "Campus Drive: 4 Days Left",
    totalSlots: 120,
    bookedSlots: 78,
    coordinates: { top: "38%", left: "74%" }
  }
];
const INITIAL_PLEDGES = [
  {
    id: "PLG-101",
    name: "Dr. Meera Malhotra",
    bloodGroup: "O-",
    city: "Chandigarh",
    pledgedAt: "Dec 2026",
    note: "Committed to quarterly voluntary red-cell donation."
  },
  {
    id: "PLG-102",
    name: "Kabir Ahluwalia",
    bloodGroup: "B+",
    city: "Mohali",
    pledgedAt: "Dec 2026",
    note: "Available for emergency platelet apheresis drives."
  },
  {
    id: "PLG-103",
    name: "Riya Bansal",
    bloodGroup: "A+",
    city: "Patiala",
    pledgedAt: "Nov 2026",
    note: "Organizing annual campus blood awareness week."
  },
  {
    id: "PLG-104",
    name: "Vikramjit Sandhu",
    bloodGroup: "AB+",
    city: "Ludhiana",
    pledgedAt: "Nov 2026",
    note: "Supporting regional trauma center reserve."
  }
];
const COMMUNITY_STORIES = [
  {
    id: "STR-1",
    quote: "My father needed two emergency units of O-negative before midnight cardiac surgery. Within 35 minutes of posting on BloodCare, two verified donors reached PGIMER.",
    person: "Anirudh Kapoor",
    role: "Patient Family Member",
    location: "PGIMER, Chandigarh",
    outcome: "2 units matched in 35 mins",
    bloodGroup: "O-"
  },
  {
    id: "STR-2",
    quote: "During the monsoon dengue surge, coordinating single-donor platelets used to take hours of phone calls. BloodCare compatibility filters connected us straight to apheresis-ready volunteers.",
    person: "Dr. Shalini Verma",
    role: "Transfusion Coordinator",
    location: "Fortis Hospital, Mohali",
    outcome: "14 platelet drives fulfilled",
    bloodGroup: "A+"
  },
  {
    id: "STR-3",
    quote: "Seeing my Digital Donor Pass track every unit and knowing when my 90-day recovery window opens turned a one-time college drive into my 11th regular donation.",
    person: "Arjun Mehta",
    role: "Regular Voluntary Donor",
    location: "Sector 16, Chandigarh",
    outcome: "11 donations \xB7 33 lives impacted",
    bloodGroup: "O-"
  }
];
export {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  COMMUNITY_STORIES,
  INITIAL_CAMPS,
  INITIAL_DONORS,
  INITIAL_PLEDGES,
  INITIAL_REQUESTS
};
