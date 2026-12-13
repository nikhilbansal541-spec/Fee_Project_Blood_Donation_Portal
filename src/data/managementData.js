function offsetIsoDate(daysOffset) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}
const INITIAL_INVENTORY_BATCHES = [
  {
    batchId: "BAT-2601",
    bankId: "BB-1",
    bankName: "PGIMER Regional Blood Bank",
    bloodGroup: "O+",
    component: "Red Cells (PRBC)",
    units: 12,
    collectedDate: offsetIsoDate(-8),
    expiryDate: offsetIsoDate(27),
    verified: true,
    status: "available"
  },
  {
    batchId: "BAT-2602",
    bankId: "BB-1",
    bankName: "PGIMER Regional Blood Bank",
    bloodGroup: "O-",
    component: "Whole Blood",
    units: 2,
    collectedDate: offsetIsoDate(-18),
    expiryDate: offsetIsoDate(17),
    verified: true,
    status: "available"
  },
  {
    batchId: "BAT-2603",
    bankId: "BB-2",
    bankName: "Civil Hospital Blood Centre",
    bloodGroup: "A+",
    component: "Platelets (SDP)",
    units: 4,
    collectedDate: offsetIsoDate(-3),
    expiryDate: offsetIsoDate(2),
    verified: true,
    status: "available"
  },
  {
    batchId: "BAT-2604",
    bankId: "BB-2",
    bankName: "Civil Hospital Blood Centre",
    bloodGroup: "B-",
    component: "Red Cells (PRBC)",
    units: 2,
    collectedDate: offsetIsoDate(-10),
    expiryDate: offsetIsoDate(25),
    verified: false,
    status: "available"
  },
  {
    batchId: "BAT-2605",
    bankId: "BB-3",
    bankName: "Rotary & Blood Bank Society",
    bloodGroup: "AB+",
    component: "Plasma (FFP)",
    units: 9,
    collectedDate: offsetIsoDate(-15),
    expiryDate: offsetIsoDate(180),
    verified: true,
    status: "available"
  },
  {
    batchId: "BAT-2606",
    bankId: "BB-4",
    bankName: "Rajindra Hospital Blood Bank",
    bloodGroup: "B+",
    component: "Whole Blood",
    units: 3,
    collectedDate: offsetIsoDate(-37),
    expiryDate: offsetIsoDate(-2),
    verified: true,
    status: "expired"
  }
];
const INITIAL_INVENTORY_TX = [
  {
    id: "TX-901",
    batchId: "BAT-2601",
    bankName: "PGIMER Regional Blood Bank",
    bloodGroup: "O+",
    component: "Red Cells (PRBC)",
    units: 12,
    type: "collection",
    actor: "Dr. Shalini Verma (Staff)",
    note: "Voluntary drive batch screened & NAT verified.",
    timestamp: "2 days ago"
  },
  {
    id: "TX-902",
    batchId: "BAT-2603",
    bankName: "Civil Hospital Blood Centre",
    bloodGroup: "A+",
    component: "Platelets (SDP)",
    units: 4,
    type: "verify",
    actor: "Lab Verification Desk",
    note: "Apheresis platelet batch cleared for 5-day storage.",
    timestamp: "Yesterday"
  }
];
const INITIAL_APPOINTMENTS = [
  {
    id: "APT-301",
    donorName: "Rahul Sharma",
    donorEmail: "rahul.sharma@bloodcare.org",
    bloodGroup: "O+",
    bankId: "BB-1",
    bankName: "PGIMER Regional Blood Bank",
    city: "Chandigarh",
    date: offsetIsoDate(2),
    slotTime: "10:30 AM",
    component: "Whole Blood",
    status: "Confirmed",
    createdAt: "2026-12-10"
  },
  {
    id: "APT-302",
    donorName: "Priya Singh",
    donorEmail: "priya.singh@bloodcare.org",
    bloodGroup: "A+",
    bankId: "BB-3",
    bankName: "Rotary & Blood Bank Society",
    city: "Mohali",
    date: offsetIsoDate(4),
    slotTime: "11:30 AM",
    component: "Platelets (SDP)",
    status: "Scheduled",
    createdAt: "2026-12-11"
  },
  {
    id: "APT-303",
    donorName: "Arjun Mehta",
    donorEmail: "arjun.mehta@bloodcare.org",
    bloodGroup: "O-",
    bankId: "BB-2",
    bankName: "Civil Hospital Blood Centre",
    city: "Chandigarh",
    date: offsetIsoDate(-5),
    slotTime: "09:30 AM",
    component: "Red Cells (PRBC)",
    status: "Completed",
    createdAt: "2026-12-02",
    certificateId: "CERT-8821"
  }
];
const INITIAL_DONATION_RECORDS = [
  {
    id: "REC-701",
    donorId: "DON-5",
    donorName: "Arjun Mehta",
    bloodGroup: "O-",
    component: "Red Cells (PRBC)",
    units: 1,
    centerId: "BB-2",
    centerName: "Civil Hospital Blood Centre",
    date: offsetIsoDate(-5),
    verified: true,
    certificateId: "CERT-8821"
  },
  {
    id: "REC-702",
    donorId: "DON-1",
    donorName: "Rahul Sharma",
    bloodGroup: "O+",
    component: "Whole Blood",
    units: 1,
    centerId: "BB-1",
    centerName: "PGIMER Regional Blood Bank",
    date: offsetIsoDate(-124),
    verified: true,
    certificateId: "CERT-8410"
  },
  {
    id: "REC-703",
    donorId: "DON-3",
    donorName: "Aman Verma",
    bloodGroup: "B+",
    component: "Platelets (SDP)",
    units: 1,
    centerId: "BB-3",
    centerName: "Rotary & Blood Bank Society",
    date: offsetIsoDate(-94),
    verified: true,
    certificateId: "CERT-8519"
  }
];
const INITIAL_NOTIFICATIONS = [
  {
    id: "NTF-1",
    title: "Critical O+ Request at Civil Hospital",
    message: "REQ-4091 requires 2 units of Red Cells (PRBC) in Sector 16, Chandigarh.",
    category: "emergency",
    timestamp: "18 mins ago",
    read: false
  },
  {
    id: "NTF-2",
    title: "Low Stock Alert: O- Reserve",
    message: "PGIMER Regional Blood Bank O- batch BAT-2602 has only 2 units remaining.",
    category: "inventory",
    timestamp: "1 hour ago",
    read: false
  },
  {
    id: "NTF-3",
    title: "Platelet Batch Expiring in 2 Days",
    message: "BAT-2603 (A+ Platelets) at Civil Hospital expires soon. Prioritize crossmatch.",
    category: "inventory",
    timestamp: "3 hours ago",
    read: false
  },
  {
    id: "NTF-4",
    title: "Donation Certificate Ready",
    message: "Verified certificate CERT-8821 issued for Arjun Mehta at Civil Hospital Blood Centre.",
    category: "donation",
    timestamp: "5 days ago",
    read: true
  }
];
const INITIAL_AUDIT_LOGS = [
  {
    id: "AUD-101",
    actor: "System Screening Engine",
    role: "System",
    action: "Flagged Expired Batch",
    target: "BAT-2606 (B+ Whole Blood, Rajindra Hospital)",
    timestamp: "Today \xB7 08:15 AM"
  },
  {
    id: "AUD-102",
    actor: "Dr. Shalini Verma",
    role: "Blood Bank Staff",
    action: "Verified Donation & Issued Certificate",
    target: "REC-701 / CERT-8821 (Arjun Mehta)",
    timestamp: "Yesterday \xB7 04:40 PM"
  }
];
const INITIAL_FEEDBACK = [
  {
    id: "FB-1",
    author: "Neha Sharma",
    role: "Patient Attendant",
    city: "Chandigarh",
    bloodGroup: "O+",
    rating: 5,
    message: "Matched with two responsive O+ donors in under 40 minutes during emergency surgery.",
    status: "approved",
    submittedAt: "Dec 08, 2026"
  },
  {
    id: "FB-2",
    author: "Gurpreet Singh",
    role: "First-Time Donor",
    city: "Mohali",
    bloodGroup: "B+",
    rating: 5,
    message: "Appointment check-in at Rotary Mohali was smooth and my verified certificate appeared immediately.",
    status: "approved",
    submittedAt: "Dec 10, 2026"
  },
  {
    id: "FB-3",
    author: "Tanvi Arora",
    role: "Campus Volunteer",
    city: "Patiala",
    bloodGroup: "A+",
    rating: 4,
    message: "Great awareness tools and myth-busting FAQs for college youth drives.",
    status: "pending",
    submittedAt: "Dec 12, 2026"
  }
];
const INITIAL_VOLUNTEERS = [
  {
    id: "VOL-1",
    name: "Rohan Malhotra",
    email: "rohan.m@bloodcare.org",
    phone: "+91 98150 21210",
    city: "Chandigarh",
    roleInterest: "Camp Coordinator",
    availability: "Weekends",
    submittedAt: "Dec 09, 2026"
  }
];
const AWARENESS_ARTICLES = [
  {
    id: "ART-1",
    title: "How One Donation Separates Into Three Life-Saving Components",
    category: "Component Therapy",
    readTime: "3 min read",
    summary: "Modern blood banks centrifuge a single 350\u2013450 mL whole-blood donation into Red Blood Cells, Platelets, and Fresh Frozen Plasma so three different patients receive targeted support.",
    keyPoints: [
      "Red Blood Cells (PRBC) last up to 35\u201342 days at 2\u20136\xB0C and restore oxygen capacity.",
      "Platelets (SDP/RDP) last only 5 days at 20\u201324\xB0C under gentle agitation\u2014making regular donors vital.",
      "Plasma (FFP) can be frozen for up to 1 year to treat clotting deficiencies and trauma shock."
    ]
  },
  {
    id: "ART-2",
    title: "Why O-Negative and AB-Negative Donors Anchor Emergency Trauma Care",
    category: "Compatibility Science",
    readTime: "4 min read",
    summary: "Before emergency crossmatching completes, trauma teams rely on O-negative red cells and AB-positive/AB-negative plasma to stabilize patients safely.",
    keyPoints: [
      "O-negative red cells lack A, B, and Rh(D) surface antigens, reducing immediate hemolytic risk.",
      "AB plasma lacks anti-A and anti-B antibodies, making AB donors universal plasma contributors.",
      "Even with universal units, hospital blood banks perform formal typing & crossmatching prior to transfusion."
    ]
  },
  {
    id: "ART-3",
    title: "Iron Recovery & Hydration Protocol After Whole-Blood Donation",
    category: "Donor Wellness",
    readTime: "3 min read",
    summary: "Smart nutrition helps replenish hemoglobin stores smoothly across your 90-day recovery interval.",
    keyPoints: [
      "Drink 500 mL of water right before and after donating to stabilize plasma volume within 24 hours.",
      "Pair iron-rich foods (spinach, lentils, dates, lean meats) with Vitamin C for optimal absorption.",
      "Avoid strenuous heavy lifting for 24 hours and allow 90 days between whole-blood donations."
    ]
  }
];
const MONTHLY_TRENDS_DATA = [
  { month: "Jul", donations: 142, requests: 128, fulfilled: 121 },
  { month: "Aug", donations: 168, requests: 154, fulfilled: 147 },
  { month: "Sep", donations: 194, requests: 176, fulfilled: 169 },
  { month: "Oct", donations: 226, requests: 198, fulfilled: 191 },
  { month: "Nov", donations: 210, requests: 185, fulfilled: 179 },
  { month: "Dec", donations: 248, requests: 204, fulfilled: 198 }
];
const DONATION_GALLERY_IMAGES = [
  {
    id: "GAL-1",
    title: "Voluntary Camp Donor Care",
    category: "Donation Camps",
    location: "Sector 16 Community Hall, Chandigarh",
    caption: "Pre-donation vitals screening and calm resting stations during weekend community blood drives.",
    src: "/src/assets/images/camp_donor_drive_1797105574795.jpg",
    alt: "Voluntary blood donor resting comfortably in a recliner while a nurse checks blood pressure"
  },
  {
    id: "GAL-2",
    title: "Serology & NAT Lab Screening",
    category: "Screening Lab",
    location: "PGIMER Regional Testing Wing",
    caption: "Every collected unit undergoes rigorous infectious-disease and blood group verification before clinical release.",
    src: "/src/assets/images/blood_lab_screening_1797105574247.jpg",
    alt: "Medical technologist in sterile gloves inspecting sealed blood component bags in a laboratory"
  },
  {
    id: "GAL-3",
    title: "Temperature-Controlled Cold Storage",
    category: "Cold Storage",
    location: "Central Blood Vault, Mohali",
    caption: "Monitored 2–6°C cold-chain inventory preserves red blood cell viability with batch-level expiry tracking.",
    src: "/src/assets/images/blood_bank_storage_1797105575621.jpg",
    alt: "Organized hospital blood bank refrigerator storing neatly labeled red blood cell units"
  },
  {
    id: "GAL-4",
    title: "Community Volunteer Coordination",
    category: "Community",
    location: "Patiala Civic Drive Desk",
    caption: "Trained campus and neighborhood volunteers welcoming first-time donors and preparing post-donation hydration.",
    src: "/src/assets/images/community_volunteers_1797105575701.jpg",
    alt: "Healthcare volunteers organizing hydration juice packs and registration kits at a blood drive desk"
  },
  {
    id: "GAL-5",
    title: "Platelet Apheresis Donation Suite",
    category: "Donation Camps",
    location: "Fortis Hematology Wing, Mohali",
    caption: "Single-donor platelet (SDP) apheresis supports dengue, oncology, and cardiac surgery patients safely.",
    src: "/src/assets/images/platelet_apheresis_donor_1797105880130.jpg",
    alt: "Donor smiling beside an automated platelet apheresis cell separator machine with a nurse assisting"
  },
  {
    id: "GAL-6",
    title: "Mobile Blood Donation Clinic Bus",
    category: "Donation Camps",
    location: "Panjab University Plaza, Chandigarh",
    caption: "Self-contained mobile medical bus bringing climate-controlled donor beds directly to campuses and tech parks.",
    src: "/src/assets/images/mobile_blood_van_1797105880119.jpg",
    alt: "White and red mobile blood donation bus parked at a campus courtyard with check-in desks"
  },
  {
    id: "GAL-7",
    title: "ABO & Rh Gel-Card Crossmatching",
    category: "Screening Lab",
    location: "GMCH-32 Immunohematology Lab",
    caption: "Formal ABO typing and serological crossmatching performed prior to every hospital blood unit issue.",
    src: "/src/assets/images/blood_crossmatch_microscope_1797105880563.jpg",
    alt: "Hematology technician inspecting an ABO blood typing gel card at an illuminated lab bench"
  },
  {
    id: "GAL-8",
    title: "Urgent Cold-Box Trauma Dispatch",
    category: "Emergency Dispatch",
    location: "Trauma Receiving Bay, Chandigarh",
    caption: "Insulated blood transport coolers ensure verified emergency units reach surgical trauma bays on time.",
    src: "/src/assets/images/emergency_blood_transport_1797105880624.jpg",
    alt: "Logistics coordinator sealing a red insulated blood transport cooler beside an ambulance bay"
  },
  {
    id: "GAL-9",
    title: "Post-Donation Recovery & Refreshments",
    category: "Community",
    location: "Rotary Blood Care Lounge, Panchkula",
    caption: "Every donor receives 15 minutes of nurse-monitored rest along with hydration juices and nutrition.",
    src: "/src/assets/images/donor_refreshment_lounge_1797105880565.jpg",
    alt: "Recovering donors smiling and enjoying fresh fruit juice and snacks while a nurse checks in"
  },
  {
    id: "GAL-10",
    title: "Youth Campus Awareness & Pledge Drive",
    category: "Community",
    location: "Thapar Campus Courtyard, Patiala",
    caption: "Student ambassadors guiding first-time donors through eligibility myths and pledge registrations.",
    src: "/src/assets/images/youth_campus_pledge_drive_1797105880623.jpg",
    alt: "College student volunteers talking with fellow students at an outdoor blood donation awareness booth"
  }
];
export {
  AWARENESS_ARTICLES,
  DONATION_GALLERY_IMAGES,
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DONATION_RECORDS,
  INITIAL_FEEDBACK,
  INITIAL_INVENTORY_BATCHES,
  INITIAL_INVENTORY_TX,
  INITIAL_NOTIFICATIONS,
  INITIAL_VOLUNTEERS,
  MONTHLY_TRENDS_DATA
};
