import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { AnimatePresence, MotionConfig, motion, useScroll, useTransform } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  Droplet,
  Info,
  MapPin,
  RotateCcw,
  Search,
  X
} from "lucide-react";
import { REGIONAL_BLOOD_BANKS } from "./data/bloodBanks";
import { INITIAL_CAMPS, INITIAL_DONORS, INITIAL_PLEDGES, INITIAL_REQUESTS } from "./data/initialData";
import {
  DONATION_GALLERY_IMAGES,
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DONATION_RECORDS,
  INITIAL_FEEDBACK,
  INITIAL_INVENTORY_BATCHES,
  INITIAL_INVENTORY_TX,
  INITIAL_NOTIFICATIONS,
  INITIAL_VOLUNTEERS
} from "./data/managementData";
import { DonationGallerySection } from "./components/DonationGallerySection";
import { Navbar } from "./components/Navbar";
import { QuickActionDock } from "./components/QuickActionDock";
import { ScrollProgressBar } from "./components/ScrollProgressBar";
import { LoadingScreen } from "./components/views/LoadingScreen";
import { HomeDashboard } from "./components/views/HomeDashboard";
import { DonorsView } from "./components/views/DonorsView";
import { ServicesView } from "./components/views/ServicesView";
import { AboutView } from "./components/views/AboutView";
import { CampsView } from "./components/views/CampsView";
import { ContactView } from "./components/views/ContactView";
import { PortalView } from "./components/views/PortalView";
import { HospitalLocatorView } from "./components/views/HospitalLocatorView";
import { RequestBloodModal } from "./components/modals/RequestBloodModal";
import { ContactDonorModal } from "./components/modals/ContactDonorModal";
import { RegisterDonorModal } from "./components/modals/RegisterDonorModal";
import { TrackRequestModal } from "./components/modals/TrackRequestModal";
import { CampBookingModal } from "./components/modals/CampBookingModal";
import { EmergencySOSModal } from "./components/modals/EmergencySOSModal";
import { getStoredUsers, LoginSignupModal, saveStoredUsers } from "./components/modals/LoginSignupModal";
import { EligibilityCheckerModal } from "./components/modals/EligibilityCheckerModal";
import { DonorCardModal } from "./components/modals/DonorCardModal";
import { CommandSearchModal } from "./components/modals/CommandSearchModal";
import { HostCampModal } from "./components/modals/HostCampModal";
import { PledgeCertificateModal } from "./components/modals/PledgeCertificateModal";
import { VerificationModal } from "./components/modals/VerificationModal";
import { DonationCertificateModal } from "./components/modals/DonationCertificateModal";
import { useGsapScrollEffects } from "./hooks/useGsapScrollEffects";
import { getWebGLCapabilities } from "./three/webglUtils";

const AmbientRBCBackdrop = lazy(() =>
  import("./components/three/AmbientRBCBackdrop").then((m) => ({ default: m.AmbientRBCBackdrop }))
);
function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
  }
}
function formatNowTime() {
  return (/* @__PURE__ */ new Date()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
function App() {
  const shellRef = useRef(null);
  const { scrollY } = useScroll();
  const orbTopY = useTransform(scrollY, [0, 1600], [0, -85]);
  const orbBottomY = useTransform(scrollY, [0, 1600], [0, 75]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState("home");
  useGsapScrollEffects(shellRef, currentView, isLoading);
  const [locatorCategoryPreset, setLocatorCategoryPreset] = useState("all");
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [portalTab, setPortalTab] = useState("analytics");
  const [donorBloodPreset, setDonorBloodPreset] = useState("all");
  const [donorCityPreset, setDonorCityPreset] = useState("all");
  const [donors, setDonors] = useState(
    () => readStoredJson("bloodcare_donors", INITIAL_DONORS)
  );
  const [requests, setRequests] = useState(
    () => readStoredJson("bloodcare_requests", INITIAL_REQUESTS)
  );
  const [camps, setCamps] = useState(
    () => readStoredJson("bloodcare_camps", INITIAL_CAMPS)
  );
  const [pledges, setPledges] = useState(
    () => readStoredJson("bloodcare_pledges", INITIAL_PLEDGES)
  );
  const [user, setUser] = useState(
    () => readStoredJson("bloodcare_user", null)
  );
  const [usersList, setUsersList] = useState(() => getStoredUsers());
  const [bloodBanks, setBloodBanks] = useState(
    () => readStoredJson("bloodcare_blood_banks", REGIONAL_BLOOD_BANKS)
  );
  const [batches, setBatches] = useState(
    () => readStoredJson("bloodcare_batches", INITIAL_INVENTORY_BATCHES)
  );
  const [transactions, setTransactions] = useState(
    () => readStoredJson("bloodcare_transactions", INITIAL_INVENTORY_TX)
  );
  const [appointments, setAppointments] = useState(
    () => readStoredJson("bloodcare_appointments", INITIAL_APPOINTMENTS)
  );
  const [donationRecords, setDonationRecords] = useState(
    () => readStoredJson("bloodcare_records", INITIAL_DONATION_RECORDS)
  );
  const [notifications, setNotifications] = useState(
    () => readStoredJson("bloodcare_notifications", INITIAL_NOTIFICATIONS)
  );
  const [auditLogs, setAuditLogs] = useState(
    () => readStoredJson("bloodcare_audit_logs", INITIAL_AUDIT_LOGS)
  );
  const [feedbackList, setFeedbackList] = useState(
    () => readStoredJson("bloodcare_feedback", INITIAL_FEEDBACK)
  );
  const [volunteers, setVolunteers] = useState(
    () => readStoredJson("bloodcare_volunteers", INITIAL_VOLUNTEERS)
  );
  const [galleryImages, setGalleryImages] = useState(
    () => readStoredJson("bloodcare_gallery", DONATION_GALLERY_IMAGES)
  );
  const [isRequestBloodOpen, setIsRequestBloodOpen] = useState(false);
  const [isTrackRequestOpen, setIsTrackRequestOpen] = useState(false);
  const [isRegisterDonorOpen, setIsRegisterDonorOpen] = useState(false);
  const [isEmergencySOSOpen, setIsEmergencySOSOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isEligibilityOpen, setIsEligibilityOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHostCampOpen, setIsHostCampOpen] = useState(false);
  const [requestPrefill, setRequestPrefill] = useState({
    hospital: "",
    city: "Chandigarh",
    component: "Whole Blood"
  });
  const [contactDonorTarget, setContactDonorTarget] = useState(null);
  const [donorCardTarget, setDonorCardTarget] = useState(null);
  const [bookingCampTarget, setBookingCampTarget] = useState(null);
  const [certificateTarget, setCertificateTarget] = useState(null);
  const [donationCertTarget, setDonationCertTarget] = useState(null);
  const [verificationTarget, setVerificationTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4e3);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuota);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuota);
  }, []);
  useEffect(() => writeStoredJson("bloodcare_donors", donors), [donors]);
  useEffect(() => writeStoredJson("bloodcare_requests", requests), [requests]);
  useEffect(() => writeStoredJson("bloodcare_camps", camps), [camps]);
  useEffect(() => writeStoredJson("bloodcare_pledges", pledges), [pledges]);
  useEffect(() => writeStoredJson("bloodcare_blood_banks", bloodBanks), [bloodBanks]);
  useEffect(() => writeStoredJson("bloodcare_batches", batches), [batches]);
  useEffect(() => writeStoredJson("bloodcare_transactions", transactions), [transactions]);
  useEffect(() => writeStoredJson("bloodcare_appointments", appointments), [appointments]);
  useEffect(() => writeStoredJson("bloodcare_records", donationRecords), [donationRecords]);
  useEffect(() => writeStoredJson("bloodcare_notifications", notifications), [notifications]);
  useEffect(() => writeStoredJson("bloodcare_audit_logs", auditLogs), [auditLogs]);
  useEffect(() => writeStoredJson("bloodcare_feedback", feedbackList), [feedbackList]);
  useEffect(() => writeStoredJson("bloodcare_volunteers", volunteers), [volunteers]);
  useEffect(() => writeStoredJson("bloodcare_gallery", galleryImages), [galleryImages]);
  useEffect(() => {
    const parseHash = () => {
      const hash = window.location.hash;
      const match = hash.match(/^#verify\/(donor|certificate)\/([A-Za-z0-9-]+)$/);
      if (match) {
        setVerificationTarget({
          type: match[1],
          id: match[2]
        });
      }
    };
    parseHash();
    window.addEventListener("hashchange", parseHash);
    return () => window.removeEventListener("hashchange", parseHash);
  }, []);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
  const pushNotification = (title, message, category) => {
    const item = {
      id: "NTF-" + Math.floor(100 + Math.random() * 899),
      title,
      message,
      category,
      timestamp: `Today \xB7 ${formatNowTime()}`,
      read: false
    };
    setNotifications((prev) => [item, ...prev]);
  };
  const pushAudit = (actor, role, action, target) => {
    const entry = {
      id: "AUD-" + Math.floor(1e3 + Math.random() * 9e3),
      actor,
      role,
      action,
      target,
      timestamp: `Today \xB7 ${formatNowTime()}`
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };
  const navigateTo = (view) => {
    if (view !== "donors") {
      setDonorBloodPreset("all");
      setDonorCityPreset("all");
    }
    if (view === "locator") {
      setLocatorCategoryPreset("all");
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openLocator = (category = "all") => {
    setLocatorCategoryPreset(category);
    setCurrentView("locator");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openPortalTab = (tab) => {
    setPortalTab(tab);
    navigateTo("portal");
  };
  const handleFindDonorsByGroup = (bloodGroup) => {
    setDonorCityPreset("all");
    setDonorBloodPreset(bloodGroup);
    setCurrentView("donors");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleSelectCity = (city) => {
    setDonorBloodPreset("all");
    setDonorCityPreset(city);
    setCurrentView("donors");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openPlainRequestBlood = () => {
    setRequestPrefill({ hospital: "", city: "Chandigarh", component: "Whole Blood" });
    setIsRequestBloodOpen(true);
  };
  const handleRequestAtHospital = (hospitalName, city) => {
    setRequestPrefill({ hospital: hospitalName, city, component: "Whole Blood" });
    setIsRequestBloodOpen(true);
  };
  const handleRequestComponent = (component) => {
    setRequestPrefill({ hospital: "", city: "Chandigarh", component });
    setIsRequestBloodOpen(true);
  };
  const handleCopyUrgentAppeal = (req) => {
    const appeal = `URGENT BLOOD APPEAL (${req.id}): Need ${req.units} unit(s) of ${req.bloodGroup} ${req.component ?? "Whole Blood"} for ${req.patientName} at ${req.hospital}, ${req.city}. Contact: ${req.phone}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(appeal).catch(() => void 0);
    }
    showToast(`Emergency SOS appeal copied to clipboard for ${req.patientName}.`, "info");
  };
  const handleCreateRequest = (data) => {
    const matchingCount = donors.filter(
      (d) => d.discoverable !== false && d.bloodGroup === data.bloodGroup && d.available
    ).length;
    const newRequest = {
      ...data,
      id: "REQ-" + Math.floor(1e3 + Math.random() * 9e3),
      timestamp: "Just now",
      status: "donors_notified",
      lifecycleStage: data.lifecycleStage ?? "Pending",
      matchedDonorsCount: matchingCount
    };
    setRequests((prev) => [newRequest, ...prev]);
    pushNotification(
      `${newRequest.urgency} ${newRequest.bloodGroup} Request (${newRequest.id})`,
      `${newRequest.units} unit(s) of ${newRequest.component ?? "Whole Blood"} needed at ${newRequest.hospital}, ${newRequest.city}.`,
      "emergency"
    );
    pushAudit(user?.name ?? "Requester", user?.role ?? "Blood Requester", "Created Emergency Request", `${newRequest.id} (${newRequest.bloodGroup})`);
    showToast(
      `Emergency Request #${newRequest.id} broadcast. ${matchingCount} verified donor(s) alerted in ${newRequest.city}.`,
      "alert"
    );
  };
  const handleVolunteerForRequest = (requestId) => {
    setRequests(
      (prev) => prev.map(
        (req) => req.id === requestId ? {
          ...req,
          matchedDonorsCount: req.matchedDonorsCount + 1,
          status: req.status === "broadcasted" ? "donors_notified" : "en_route",
          lifecycleStage: "In Progress"
        } : req
      )
    );
    pushNotification("Donor Responding", `A volunteer donor is en route for ${requestId}.`, "request_status");
    showToast(`Thank you! You are listed as responding for ${requestId}.`);
  };
  const handleFulfillRequest = (requestId) => {
    setRequests(
      (prev) => prev.map(
        (req) => req.id === requestId ? { ...req, status: "fulfilled", lifecycleStage: "Fulfilled" } : req
      )
    );
    pushNotification("Request Fulfilled", `Blood request ${requestId} has been marked fulfilled.`, "request_status");
    showToast(`Request ${requestId} marked as fulfilled.`, "info");
  };
  const handleUpdateRequestLifecycle = (requestId, stage) => {
    setRequests(
      (prev) => prev.map((req) => {
        if (req.id !== requestId) return req;
        const mappedStatus = stage === "Fulfilled" ? "fulfilled" : stage === "In Progress" ? "en_route" : stage === "Donor Matched" || stage === "Verified" ? "donors_notified" : "broadcasted";
        return {
          ...req,
          lifecycleStage: stage,
          status: mappedStatus,
          verifiedByAdmin: stage === "Verified" ? true : req.verifiedByAdmin
        };
      })
    );
    pushNotification("Request Status Updated", `${requestId} moved to ${stage}.`, "request_status");
    pushAudit(user?.name ?? "Staff", user?.role ?? "Staff", `Updated Request to ${stage}`, requestId);
    showToast(`Request ${requestId} updated to ${stage}.`, "info");
  };
  const handleVerifyRequest = (requestId) => {
    setRequests(
      (prev) => prev.map(
        (req) => req.id === requestId ? {
          ...req,
          verifiedByAdmin: true,
          lifecycleStage: req.lifecycleStage === "Pending" ? "Verified" : req.lifecycleStage
        } : req
      )
    );
    pushAudit(user?.name ?? "Administrator", user?.role ?? "Administrator", "Verified Blood Request", requestId);
    showToast(`Request ${requestId} verified by admin.`);
  };
  const handleToggleDonorAvailability = (donorId) => {
    setDonors(
      (prev) => prev.map(
        (d) => d.id === donorId ? { ...d, available: !d.available } : d
      )
    );
    showToast("Donor availability status updated.", "info");
  };
  const handleUpdateDonor = (donorId, patch) => {
    setDonors(
      (prev) => prev.map((d) => d.id === donorId ? { ...d, ...patch } : d)
    );
    pushAudit(user?.name ?? "Donor", user?.role ?? "Blood Donor", "Updated Donor Profile / Privacy", donorId);
    showToast("Donor profile & privacy settings updated.");
  };
  const handleRegisterDonor = (data) => {
    const newDonor = {
      ...data,
      id: "DON-" + (donors.length + 1),
      donationsCount: 1,
      verified: false
    };
    setDonors((prev) => [newDonor, ...prev]);
    pushNotification(
      "New Donor Registered",
      `${newDonor.name} (${newDonor.bloodGroup}) registered in ${newDonor.city}. Pending admin verification.`,
      "donation"
    );
    showToast(
      `Welcome ${newDonor.name}. You are registered as an active ${newDonor.bloodGroup} donor.`
    );
  };
  const handleConfirmCampBooking = (campId, slotTime, donorName) => {
    setCamps(
      (prev) => prev.map(
        (c) => c.id === campId ? { ...c, bookedSlots: Math.min(c.bookedSlots + 1, c.totalSlots) } : c
      )
    );
    pushNotification("Camp Slot Reserved", `${donorName} booked ${slotTime}.`, "appointment");
    showToast(`Slot reserved for ${donorName} on ${slotTime}.`);
  };
  const handleHostCamp = (data) => {
    const newCamp = {
      ...data,
      id: "CAMP-" + (camps.length + 1),
      bookedSlots: 0,
      countdownLabel: `${data.city} Drive: Open`,
      coordinates: {
        top: `${28 + camps.length * 19 % 46}%`,
        left: `${22 + camps.length * 23 % 58}%`
      }
    };
    setCamps((prev) => [newCamp, ...prev]);
    showToast(`Donation camp "${newCamp.title}" published to the BloodCare network.`);
  };
  const handleAddPledge = (data) => {
    const newPledge = {
      ...data,
      id: "PLG-" + Math.floor(200 + Math.random() * 799),
      pledgedAt: "Dec 2026"
    };
    setPledges((prev) => [newPledge, ...prev]);
    showToast(`Thank you ${newPledge.name}! Your Donor Pledge Certificate is ready.`);
    return newPledge;
  };
  const handleAddBatch = (data) => {
    const bank = bloodBanks.find((b) => b.id === data.bankId);
    const batchId = "BAT-" + Math.floor(2700 + Math.random() * 7e3);
    const newBatch = {
      batchId,
      bankId: data.bankId,
      bankName: bank?.name ?? "Regional Blood Bank",
      bloodGroup: data.bloodGroup,
      component: data.component,
      units: data.units,
      collectedDate: data.collectedDate,
      expiryDate: data.expiryDate,
      verified: false,
      status: "available"
    };
    setBatches((prev) => [newBatch, ...prev]);
    setTransactions((prev) => [
      {
        id: "TX-" + Math.floor(1e3 + Math.random() * 8999),
        batchId,
        bankName: newBatch.bankName,
        bloodGroup: newBatch.bloodGroup,
        component: newBatch.component,
        units: newBatch.units,
        type: "collection",
        actor: user?.name ?? "Staff",
        note: "Collected batch awaiting lab verification before transfusion release.",
        timestamp: `Today \xB7 ${formatNowTime()}`
      },
      ...prev
    ]);
    pushAudit(user?.name ?? "Staff", user?.role ?? "Blood Bank Staff", "Logged Collection Batch", `${batchId} (${data.bloodGroup})`);
    showToast(`Batch ${batchId} logged. Verify screening before issuing units.`);
  };
  const handleVerifyBatch = (batchId) => {
    const target = batches.find((b) => b.batchId === batchId);
    if (!target) return;
    setBatches(
      (prev) => prev.map((b) => b.batchId === batchId ? { ...b, verified: true } : b)
    );
    setTransactions((prev) => [
      {
        id: "TX-" + Math.floor(1e3 + Math.random() * 8999),
        batchId,
        bankName: target.bankName,
        bloodGroup: target.bloodGroup,
        component: target.component,
        units: target.units,
        type: "verify",
        actor: user?.name ?? "Staff",
        note: "Batch cleared serology/NAT screening and marked ready for transfusion.",
        timestamp: `Today \xB7 ${formatNowTime()}`
      },
      ...prev
    ]);
    pushAudit(user?.name ?? "Staff", user?.role ?? "Blood Bank Staff", "Verified Blood Batch", batchId);
    showToast(`Batch ${batchId} verified and cleared for transfusion.`);
  };
  const handleIssueBatchUnits = (batchId, unitsToIssue, destination) => {
    const todayIso = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const target = batches.find((b) => b.batchId === batchId);
    if (!target) return;
    if (!target.verified || target.expiryDate < todayIso || target.status !== "available" || target.units < unitsToIssue) {
      showToast(`Safety Block: Batch ${batchId} cannot be issued (unverified, expired, or empty).`, "alert");
      return;
    }
    const remaining = target.units - unitsToIssue;
    setBatches(
      (prev) => prev.map(
        (b) => b.batchId === batchId ? { ...b, units: remaining, status: remaining === 0 ? "issued" : "available" } : b
      )
    );
    setTransactions((prev) => [
      {
        id: "TX-" + Math.floor(1e3 + Math.random() * 8999),
        batchId,
        bankName: target.bankName,
        bloodGroup: target.bloodGroup,
        component: target.component,
        units: unitsToIssue,
        type: "issue",
        actor: user?.name ?? "Staff",
        note: `Issued ${unitsToIssue} unit(s) to ${destination}.`,
        timestamp: `Today \xB7 ${formatNowTime()}`
      },
      ...prev
    ]);
    if (remaining <= 2) {
      pushNotification(
        `Low Stock Alert: ${target.bloodGroup}`,
        `${target.bankName} batch ${batchId} dropped to ${remaining} unit(s).`,
        "inventory"
      );
    }
    pushAudit(user?.name ?? "Staff", user?.role ?? "Blood Bank Staff", "Issued Blood Units", `${batchId} \u2192 ${destination}`);
    showToast(`Issued ${unitsToIssue} unit from ${batchId} to ${destination}.`, "info");
  };
  const handleQuarantineBatch = (batchId) => {
    const target = batches.find((b) => b.batchId === batchId);
    if (!target) return;
    setBatches(
      (prev) => prev.map((b) => b.batchId === batchId ? { ...b, status: "quarantined" } : b)
    );
    setTransactions((prev) => [
      {
        id: "TX-" + Math.floor(1e3 + Math.random() * 8999),
        batchId,
        bankName: target.bankName,
        bloodGroup: target.bloodGroup,
        component: target.component,
        units: target.units,
        type: "quarantine",
        actor: user?.name ?? "Staff",
        note: "Batch quarantined from active inventory.",
        timestamp: `Today \xB7 ${formatNowTime()}`
      },
      ...prev
    ]);
    pushAudit(user?.name ?? "Staff", user?.role ?? "Blood Bank Staff", "Quarantined Batch", batchId);
    showToast(`Batch ${batchId} moved to quarantine.`, "info");
  };
  const handleBookAppointment = (data) => {
    const bank = bloodBanks.find((b) => b.id === data.bankId);
    const newApt = {
      id: "APT-" + Math.floor(400 + Math.random() * 599),
      donorName: data.donorName,
      donorEmail: data.donorEmail,
      bloodGroup: data.bloodGroup,
      bankId: data.bankId,
      bankName: bank?.name ?? "Regional Blood Bank",
      city: bank?.city ?? "Chandigarh",
      date: data.date,
      slotTime: data.slotTime,
      component: data.component,
      status: "Scheduled",
      createdAt: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
    };
    setAppointments((prev) => [newApt, ...prev]);
    pushNotification(
      `Appointment Booked (${newApt.id})`,
      `${newApt.donorName} scheduled ${newApt.component} donation at ${newApt.bankName} on ${newApt.date} (${newApt.slotTime}).`,
      "appointment"
    );
    showToast(`Appointment ${newApt.id} confirmed for ${newApt.date} at ${newApt.slotTime}.`);
  };
  const handleUpdateAppointmentStatus = (appointmentId, status) => {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target) return;
    if (status === "Completed") {
      const matchedDonor = donors.find(
        (d) => d.name.trim().toLowerCase() === target.donorName.trim().toLowerCase()
      );
      const certId = "CERT-" + Math.floor(1e3 + Math.random() * 8999);
      const recordId = "REC-" + Math.floor(100 + Math.random() * 899);
      const newRecord = {
        id: recordId,
        donorId: matchedDonor?.id ?? "DON-APT",
        donorName: target.donorName,
        bloodGroup: target.bloodGroup,
        component: target.component,
        units: 1,
        centerId: target.bankId,
        centerName: target.bankName,
        date: target.date,
        verified: true,
        certificateId: certId
      };
      if (matchedDonor) {
        setDonors(
          (prev) => prev.map(
            (d) => d.id === matchedDonor.id ? {
              ...d,
              donationsCount: d.donationsCount + 1,
              lastDonated: "Just completed",
              lastDonationIso: target.date
            } : d
          )
        );
      }
      setDonationRecords((prev) => [newRecord, ...prev]);
      setAppointments(
        (prev) => prev.map(
          (a) => a.id === appointmentId ? { ...a, status: "Completed", certificateId: certId } : a
        )
      );
      pushNotification(
        `Donation Verified & Certificate Issued (${certId})`,
        `${target.donorName} completed verified donation at ${target.bankName}.`,
        "donation"
      );
      pushAudit(user?.name ?? "Staff", user?.role ?? "Blood Bank Staff", "Completed Donation & Issued Certificate", `${appointmentId} / ${certId}`);
      showToast(`Donation verified! Certificate ${certId} issued for ${target.donorName}.`);
      return;
    }
    setAppointments(
      (prev) => prev.map((a) => a.id === appointmentId ? { ...a, status } : a)
    );
    pushNotification("Appointment Updated", `${appointmentId} status changed to ${status}.`, "appointment");
    showToast(`Appointment ${appointmentId} marked ${status}.`, "info");
  };
  const handleRescheduleAppointment = (appointmentId, date, slotTime) => {
    setAppointments(
      (prev) => prev.map((a) => a.id === appointmentId ? { ...a, date, slotTime } : a)
    );
    pushNotification("Appointment Rescheduled", `${appointmentId} moved to ${date} at ${slotTime}.`, "appointment");
    showToast(`Appointment ${appointmentId} rescheduled to ${date} (${slotTime}).`, "info");
  };
  const handleVerifyDonor = (donorId) => {
    setDonors(
      (prev) => prev.map((d) => d.id === donorId ? { ...d, verified: !d.verified } : d)
    );
    pushAudit(user?.name ?? "Administrator", user?.role ?? "Administrator", "Toggled Donor Verification", donorId);
    showToast(`Donor ${donorId} verification updated.`);
  };
  const handleVerifyBank = (bankId) => {
    setBloodBanks(
      (prev) => prev.map((b) => b.id === bankId ? { ...b, verified: !b.verified } : b)
    );
    pushAudit(user?.name ?? "Administrator", user?.role ?? "Administrator", "Toggled Blood Bank Verification", bankId);
    showToast(`Blood Bank ${bankId} verification updated.`);
  };
  const handleChangeUserRole = (email, role) => {
    const updated = usersList.map((u) => u.email === email ? { ...u, role } : u);
    setUsersList(updated);
    saveStoredUsers(updated);
    if (user && user.email === email) {
      const nextCurrent = { ...user, role };
      setUser(nextCurrent);
      writeStoredJson("bloodcare_user", nextCurrent);
    }
    pushAudit(user?.name ?? "Administrator", user?.role ?? "Administrator", `Changed User Role to ${role}`, email);
    showToast(`Updated role for ${email} to ${role}.`, "info");
  };
  const handleSubmitFeedback = (data) => {
    const item = {
      ...data,
      id: "FB-" + Math.floor(100 + Math.random() * 899),
      status: "pending",
      submittedAt: "Dec 12, 2026"
    };
    setFeedbackList((prev) => [item, ...prev]);
    showToast("Thank you! Your review has been sent to the Admin moderation queue.", "info");
  };
  const handleModerateFeedback = (feedbackId, status) => {
    setFeedbackList(
      (prev) => prev.map((f) => f.id === feedbackId ? { ...f, status } : f)
    );
    pushAudit(user?.name ?? "Administrator", user?.role ?? "Administrator", `Moderated Review (${status})`, feedbackId);
    showToast(`Community feedback ${feedbackId} marked ${status}.`, "info");
  };
  const handleRegisterVolunteer = (data) => {
    const item = {
      ...data,
      id: "VOL-" + Math.floor(100 + Math.random() * 899),
      submittedAt: "Dec 12, 2026"
    };
    setVolunteers((prev) => [item, ...prev]);
    pushAudit(item.name, "Volunteer", "Submitted Volunteer Application", item.roleInterest);
    showToast(`Thanks ${item.name}! Your volunteer application for ${item.roleInterest} is logged.`);
  };
  const handleUpdateProfile = (patch) => {
    if (!user) return;
    const updated = { ...user, ...patch };
    setUser(updated);
    writeStoredJson("bloodcare_user", updated);
    const nextList = usersList.map((u) => u.email === updated.email ? updated : u);
    setUsersList(nextList);
    saveStoredUsers(nextList);
    pushAudit(updated.name, updated.role, "Updated Account Profile & Privacy", updated.email);
    showToast("Profile and privacy settings saved.");
  };
  const handleActivateDemoRole = (role) => {
    const demoUser = {
      id: role === "Administrator" ? "USR-ADMIN" : "USR-STAFF",
      name: role === "Administrator" ? "Dr. Vikram Sethi" : "Dr. Shalini Verma",
      email: role === "Administrator" ? "admin@bloodcare.org" : "staff@bloodcare.org",
      bloodGroup: "O+",
      city: "Chandigarh",
      role,
      emailVerified: true,
      consentDiscoverable: false,
      consentShareContact: false
    };
    setUser(demoUser);
    writeStoredJson("bloodcare_user", demoUser);
    if (!usersList.some((u) => u.email === demoUser.email)) {
      const next = [...usersList, demoUser];
      setUsersList(next);
      saveStoredUsers(next);
    }
    pushAudit(demoUser.name, demoUser.role, "Activated Demo Session", demoUser.role);
    showToast(`Signed in as ${demoUser.name} (${role}).`);
  };
  const handleLogout = () => {
    try {
      localStorage.removeItem("bloodcare_user");
    } catch {
    }
    if (user) {
      pushAudit(user.name, user.role, "Signed Out", user.email);
    }
    setUser(null);
    showToast("You have been signed out.", "info");
  };
  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const webglAvailable = getWebGLCapabilities().available;
  const appShell = (
    <MotionConfig reducedMotion="user">
      <div
        ref={shellRef}
        className="relative min-h-screen bg-[#06080c] bg-grid-backdrop text-white flex flex-col overflow-x-clip"
      >
        <ScrollProgressBar />

        {quotaExceeded && (
          <div
            role="alert"
            className="sticky top-0 z-[60] w-full bg-amber-950/95 border-b border-amber-500/50 text-amber-100 px-4 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Google Maps daily demo quota reached (100 req/day). Wait for quota reset or configure your own Google Cloud project.{" "}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-bold text-amber-300 hover:text-white"
                >
                  Learn more
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setQuotaExceeded(false)}
              aria-label="Dismiss quota warning"
              className="text-amber-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {
    /* Ambient drifting crimson background aura with scroll parallax */
  }
        <motion.div
    aria-hidden="true"
    style={{ y: orbTopY }}
    className="pointer-events-none fixed -top-36 -left-32 w-[480px] h-[480px] rounded-full bg-[#e60000]/[0.09] blur-[140px] animate-orb"
  />
        <motion.div
    aria-hidden="true"
    style={{ y: orbBottomY, animationDelay: "-6s" }}
    className="pointer-events-none fixed -bottom-40 -right-32 w-[460px] h-[460px] rounded-full bg-[#990000]/[0.08] blur-[140px] animate-orb"
  />

        {/* 3D Biconcave Red Blood Cell Atmospheric Backdrop (lazy-loaded with CSS fallback) */}
        {webglAvailable ? (
          <Suspense fallback={null}>
            <AmbientRBCBackdrop paused={isLoading} />
          </Suspense>
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden z-0"
          >
            {[
              { left: "8%", top: "78%", size: "w-3 h-3", delay: "0s" },
              { left: "24%", top: "88%", size: "w-2 h-2", delay: "2.5s" },
              { left: "52%", top: "82%", size: "w-2.5 h-2.5", delay: "5s" },
              { left: "72%", top: "90%", size: "w-3.5 h-3.5", delay: "1.4s" },
              { left: "88%", top: "76%", size: "w-2 h-2", delay: "3.8s" },
              { left: "94%", top: "86%", size: "w-3 h-3", delay: "6.2s" }
            ].map((particle, idx) => (
              <span
                key={idx}
                className={`absolute rounded-full bg-[#e60000]/35 ring-2 ring-[#ff4d4d]/20 animate-rbc ${particle.size}`}
                style={{
                  left: particle.left,
                  top: particle.top,
                  animationDelay: particle.delay
                }}
              />
            ))}
          </div>
        )}

        <AnimatePresence>
          {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
        </AnimatePresence>

        <Navbar
          currentView={currentView}
          onNavigate={navigateTo}
          onOpenLogin={() => setIsLoginOpen(true)}
          user={user}
          onLogout={handleLogout}
        />

        <main className="relative z-10 flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentView === "home" && <HomeDashboard
    onNavigate={navigateTo}
    onOpenPortalTab={openPortalTab}
    onOpenLocator={openLocator}
    apiKeyAvailable={Boolean(MAPS_API_KEY)}
    onFindDonorsByGroup={handleFindDonorsByGroup}
    onSelectCity={handleSelectCity}
    onRequestBlood={openPlainRequestBlood}
    onRequestAtHospital={handleRequestAtHospital}
    onRequestComponent={handleRequestComponent}
    onCopyUrgentAppeal={handleCopyUrgentAppeal}
    onTrackRequest={() => setIsTrackRequestOpen(true)}
    onRegisterDonor={() => setIsRegisterDonorOpen(true)}
    onEmergencySOS={() => setIsEmergencySOSOpen(true)}
    onOpenEligibility={() => setIsEligibilityOpen(true)}
    onOpenSearch={() => setIsSearchOpen(true)}
    onSelectCamp={(camp) => setBookingCampTarget(camp)}
    onVolunteerForRequest={handleVolunteerForRequest}
    onFulfillRequest={handleFulfillRequest}
    onSubmitFeedback={handleSubmitFeedback}
    camps={camps}
    donors={donors}
    requests={requests}
    bloodBanks={bloodBanks}
    feedbackList={feedbackList}
    galleryImages={galleryImages}
  />}

              {currentView === "locator" && <HospitalLocatorView
    initialCategory={locatorCategoryPreset}
    onNavigate={navigateTo}
    onRequestAtHospital={handleRequestAtHospital}
    onBookDonationSlot={() => openPortalTab("appointments")}
    onEmergencySOS={() => setIsEmergencySOSOpen(true)}
    apiKeyAvailable={Boolean(MAPS_API_KEY)}
  />}

              {currentView === "donors" && <DonorsView
    donors={donors}
    donationRecords={donationRecords}
    initialBloodFilter={donorBloodPreset}
    initialCityFilter={donorCityPreset}
    onContactDonor={(donor) => setContactDonorTarget(donor)}
    onViewDonorCard={(donor) => setDonorCardTarget(donor)}
    onToggleAvailability={handleToggleDonorAvailability}
    onUpdateDonor={handleUpdateDonor}
    onOpenCertificate={(rec) => setDonationCertTarget(rec)}
    onRegisterDonor={() => setIsRegisterDonorOpen(true)}
  />}

              {currentView === "services" && <ServicesView
    donors={donors}
    onNavigate={navigateTo}
    onOpenPortalTab={openPortalTab}
    onOpenLocator={openLocator}
    onFindDonorsByGroup={handleFindDonorsByGroup}
    onRequestBlood={openPlainRequestBlood}
    onTrackRequest={() => setIsTrackRequestOpen(true)}
    onRegisterDonor={() => setIsRegisterDonorOpen(true)}
    onEmergencySOS={() => setIsEmergencySOSOpen(true)}
    onOpenEligibility={() => setIsEligibilityOpen(true)}
  />}

              {currentView === "about" && <AboutView
    onRegisterDonor={() => setIsRegisterDonorOpen(true)}
    onNavigate={navigateTo}
    pledges={pledges}
    onAddPledge={handleAddPledge}
    onOpenCertificate={(pledge) => setCertificateTarget(pledge)}
    onRegisterVolunteer={handleRegisterVolunteer}
  />}

              {currentView === "camps" && <CampsView
    camps={camps}
    onBookCamp={(camp) => setBookingCampTarget(camp)}
    onOpenHostCamp={() => setIsHostCampOpen(true)}
  />}

              {currentView === "contact" && <ContactView onEmergencySOS={() => setIsEmergencySOSOpen(true)} />}

              {currentView === "gallery" && <div className="space-y-6">
                <DonationGallerySection
    standalone
    photos={galleryImages}
    onAddPhoto={(newPhoto) => {
      const entry = {
        ...newPhoto,
        id: "GAL-" + Math.floor(100 + Math.random() * 899)
      };
      setGalleryImages((prev) => [entry, ...prev]);
      showToast(`Added "${entry.title}" to the community gallery.`);
    }}
  />
              </div>}

              {currentView === "portal" && <PortalView
    initialTab={portalTab}
    user={user}
    usersList={usersList}
    donors={donors}
    requests={requests}
    bloodBanks={bloodBanks}
    batches={batches}
    transactions={transactions}
    appointments={appointments}
    records={donationRecords}
    notifications={notifications}
    feedbackList={feedbackList}
    volunteers={volunteers}
    auditLogs={auditLogs}
    onOpenLogin={() => setIsLoginOpen(true)}
    onRequestBlood={openPlainRequestBlood}
    onContactDonor={(donor) => setContactDonorTarget(donor)}
    onOpenCertificate={(rec) => setDonationCertTarget(rec)}
    onAddBatch={handleAddBatch}
    onVerifyBatch={handleVerifyBatch}
    onIssueBatchUnits={handleIssueBatchUnits}
    onQuarantineBatch={handleQuarantineBatch}
    onBookAppointment={handleBookAppointment}
    onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
    onRescheduleAppointment={handleRescheduleAppointment}
    onUpdateRequestLifecycle={handleUpdateRequestLifecycle}
    onVerifyRequest={handleVerifyRequest}
    onVerifyDonor={handleVerifyDonor}
    onVerifyBank={handleVerifyBank}
    onChangeUserRole={handleChangeUserRole}
    onModerateFeedback={handleModerateFeedback}
    onUpdateProfile={handleUpdateProfile}
    onMarkNotificationRead={(id) => setNotifications(
      (prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n)
    )}
    onMarkAllNotificationsRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
    onActivateDemoAdmin={() => handleActivateDemoRole("Administrator")}
    onActivateDemoStaff={() => handleActivateDemoRole("Blood Bank Staff")}
    onNotifyCsvExport={() => showToast("Analytics CSV report downloaded.", "info")}
  />}
            </motion.div>
          </AnimatePresence>
        </main>

        {
    /* Global Animated Toast */
  }
        <AnimatePresence>
          {toast && <motion.div
    role="status"
    aria-live="polite"
    initial={{ opacity: 0, y: 24, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 16, scale: 0.95 }}
    transition={{ type: "spring", stiffness: 360, damping: 26 }}
    className="fixed bottom-20 right-4 left-4 md:left-auto md:bottom-6 md:right-6 z-50 md:max-w-md"
  >
              <div
    className={`px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border text-xs sm:text-sm font-semibold bg-[#12161f] ${toast.type === "alert" ? "text-red-400 border-red-600/70" : toast.type === "info" ? "text-blue-400 border-blue-600/70" : "text-emerald-400 border-emerald-600/70"}`}
  >
                {toast.type === "alert" ? <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" /> : toast.type === "info" ? <Info className="w-4 h-4 shrink-0" aria-hidden="true" /> : <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
                <span>{toast.message}</span>
                <button
    type="button"
    aria-label="Dismiss notification"
    onClick={() => setToast(null)}
    className="text-[#8b95a5] hover:text-white ml-1 cursor-pointer"
  >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>}
        </AnimatePresence>

        {
    /* Modals */
  }
        <RequestBloodModal
    isOpen={isRequestBloodOpen}
    onClose={() => setIsRequestBloodOpen(false)}
    onSubmit={handleCreateRequest}
    donors={donors}
    prefillHospital={requestPrefill.hospital}
    prefillCity={requestPrefill.city}
    prefillComponent={requestPrefill.component}
  />
        <ContactDonorModal
    donor={contactDonorTarget}
    onClose={() => setContactDonorTarget(null)}
    onSendAlert={(donorName) => showToast(`Emergency alert ping dispatched to ${donorName}.`, "alert")}
  />
        <DonorCardModal
    donor={donorCardTarget}
    onClose={() => setDonorCardTarget(null)}
    onContact={(donor) => setContactDonorTarget(donor)}
    onDownloadSuccess={(donorName) => showToast(`Digital ID Pass saved for ${donorName}.`, "info")}
    onOpenVerification={(donorId) => setVerificationTarget({ type: "donor", id: donorId })}
  />
        <DonationCertificateModal
    record={donationCertTarget}
    onClose={() => setDonationCertTarget(null)}
    onOpenVerification={(certId) => setVerificationTarget({ type: "certificate", id: certId })}
    onDownloadSuccess={(certId) => showToast(`Donation Certificate ${certId} prepared.`, "info")}
  />
        <VerificationModal
    target={verificationTarget}
    donors={donors}
    records={donationRecords}
    onClose={() => {
      setVerificationTarget(null);
      if (window.location.hash.startsWith("#verify/")) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    }}
  />
        <HostCampModal
    isOpen={isHostCampOpen}
    onClose={() => setIsHostCampOpen(false)}
    onHostCamp={handleHostCamp}
  />
        <PledgeCertificateModal
    pledge={certificateTarget}
    onClose={() => setCertificateTarget(null)}
    onDownloadSuccess={() => showToast("Voluntary Donor Pledge Certificate saved (.SVG).", "info")}
  />
        <RegisterDonorModal
    isOpen={isRegisterDonorOpen}
    onClose={() => setIsRegisterDonorOpen(false)}
    onRegister={handleRegisterDonor}
  />
        <TrackRequestModal
    isOpen={isTrackRequestOpen}
    onClose={() => setIsTrackRequestOpen(false)}
    requests={requests}
    donors={donors}
    onOpenNewRequest={() => {
      setIsTrackRequestOpen(false);
      openPlainRequestBlood();
    }}
    onCancelRequest={(id) => handleUpdateRequestLifecycle(id, "Cancelled")}
    onAdvanceStage={handleUpdateRequestLifecycle}
    onContactDonor={(donor) => setContactDonorTarget(donor)}
  />
        <CampBookingModal
    camp={bookingCampTarget}
    onClose={() => setBookingCampTarget(null)}
    onConfirmBooking={handleConfirmCampBooking}
  />
        <EmergencySOSModal
    isOpen={isEmergencySOSOpen}
    onClose={() => setIsEmergencySOSOpen(false)}
    onRequestBlood={openPlainRequestBlood}
    onOpenEmergencyLocator={() => openLocator("emergency")}
  />
        <EligibilityCheckerModal
    isOpen={isEligibilityOpen}
    onClose={() => setIsEligibilityOpen(false)}
    onProceedToRegister={() => setIsRegisterDonorOpen(true)}
  />
        <CommandSearchModal
    isOpen={isSearchOpen}
    onClose={() => setIsSearchOpen(false)}
    donors={donors}
    camps={camps}
    onNavigate={navigateTo}
    onOpenLocator={openLocator}
    onSelectDonor={(donor) => setContactDonorTarget(donor)}
    onSelectCamp={(camp) => setBookingCampTarget(camp)}
    onRequestBlood={openPlainRequestBlood}
    onOpenEligibility={() => setIsEligibilityOpen(true)}
    onEmergencySOS={() => setIsEmergencySOSOpen(true)}
  />
        <LoginSignupModal
    isOpen={isLoginOpen}
    onClose={() => setIsLoginOpen(false)}
    onLoginSuccess={(loggedUser) => {
      setUser(loggedUser);
      setUsersList(getStoredUsers());
      showToast(`Logged in as ${loggedUser.name} (${loggedUser.role}).`);
    }}
    onAuditLog={pushAudit}
  />

        <QuickActionDock
    currentView={currentView}
    unreadNotifications={unreadNotifications}
    onNavigate={navigateTo}
    onOpenLocator={openLocator}
    onOpenSearch={() => setIsSearchOpen(true)}
    onRequestBlood={openPlainRequestBlood}
    onOpenEligibility={() => setIsEligibilityOpen(true)}
    onEmergencySOS={() => setIsEmergencySOSOpen(true)}
  />

        {
    /* Footer */
  }
        <footer className="relative z-10 w-full border-t border-[#1e2533] bg-[#05070a] py-6 pb-24 md:pb-6 text-xs text-[#8b95a5] print:hidden">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Droplet className="w-4 h-4 text-[#e60000] fill-[#e60000]" aria-hidden="true" />
              <span className="text-white font-bold">BloodCare</span>
              <span aria-hidden="true">·</span>
              <span>© 2026 Verified Donors &amp; Hospitals</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
    type="button"
    onClick={() => openLocator("all")}
    className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
  >
                <MapPin className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                Hospital Locator
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={() => openPortalTab("analytics")}
    className="hover:text-white cursor-pointer"
  >
                Management Hub
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={() => setIsSearchOpen(true)}
    className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
  >
                <Search className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
                Quick Search (Ctrl+K)
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={() => setIsLoading(true)}
    className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
  >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Replay Loader
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={() => setIsEligibilityOpen(true)}
    className="hover:text-white cursor-pointer"
  >
                Eligibility Check
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={() => setIsEmergencySOSOpen(true)}
    className="text-[#ff5252] hover:underline font-semibold cursor-pointer"
  >
                24/7 Helpline: +91 98765 43210
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={openPlainRequestBlood}
    className="hover:text-white cursor-pointer"
  >
                Request Blood
              </button>
              <span aria-hidden="true">·</span>
              <button
    type="button"
    onClick={() => navigateTo("camps")}
    className="hover:text-white cursor-pointer"
  >
                Donation Camps
              </button>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );

  if (!MAPS_API_KEY) {
    return appShell;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={["places", "marker", "routes"]}
    >
      {appShell}
    </APIProvider>
  );
}
export {
  App as default
};
