import { daysBetween } from "./security";
const RBC_COMPATIBILITY = {
  "O-": {
    donateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    receiveFrom: ["O-"]
  },
  "O+": {
    donateTo: ["O+", "A+", "B+", "AB+"],
    receiveFrom: ["O-", "O+"]
  },
  "A-": {
    donateTo: ["A-", "A+", "AB-", "AB+"],
    receiveFrom: ["O-", "A-"]
  },
  "A+": {
    donateTo: ["A+", "AB+"],
    receiveFrom: ["O-", "O+", "A-", "A+"]
  },
  "B-": {
    donateTo: ["B-", "B+", "AB-", "AB+"],
    receiveFrom: ["O-", "B-"]
  },
  "B+": {
    donateTo: ["B+", "AB+"],
    receiveFrom: ["O-", "O+", "B-", "B+"]
  },
  "AB-": {
    donateTo: ["AB-", "AB+"],
    receiveFrom: ["O-", "A-", "B-", "AB-"]
  },
  "AB+": {
    donateTo: ["AB+"],
    receiveFrom: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]
  }
};
const PLASMA_COMPATIBILITY = {
  "AB+": {
    donateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    receiveFrom: ["AB+"]
  },
  "AB-": {
    donateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    receiveFrom: ["AB-", "AB+"]
  },
  "A+": {
    donateTo: ["O+", "O-", "A+", "A-"],
    receiveFrom: ["A+", "A-", "AB+", "AB-"]
  },
  "A-": {
    donateTo: ["O+", "O-", "A+", "A-"],
    receiveFrom: ["A-", "AB-"]
  },
  "B+": {
    donateTo: ["O+", "O-", "B+", "B-"],
    receiveFrom: ["B+", "B-", "AB+", "AB-"]
  },
  "B-": {
    donateTo: ["O+", "O-", "B+", "B-"],
    receiveFrom: ["B-", "AB-"]
  },
  "O+": {
    donateTo: ["O+", "O-"],
    receiveFrom: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"]
  },
  "O-": {
    donateTo: ["O+", "O-"],
    receiveFrom: ["O-", "A-", "B-", "AB-"]
  }
};
function getCompatibleDonorGroups(recipientGroup, component = "Whole Blood") {
  if (component === "Plasma (FFP)") {
    return PLASMA_COMPATIBILITY[recipientGroup].receiveFrom;
  }
  return RBC_COMPATIBILITY[recipientGroup].receiveFrom;
}
const NEARBY_CITIES = {
  chandigarh: ["mohali", "panchkula", "rajpura"],
  mohali: ["chandigarh", "panchkula", "rajpura"],
  panchkula: ["chandigarh", "mohali"],
  patiala: ["rajpura", "ludhiana", "chandigarh"],
  rajpura: ["patiala", "chandigarh", "mohali"],
  ludhiana: ["patiala", "mohali"]
};
function rankMatchingDonors(request, donors) {
  const component = request.component ?? "Whole Blood";
  const compatibleGroups = getCompatibleDonorGroups(request.bloodGroup, component);
  const reqCityLower = request.city.trim().toLowerCase();
  const nearbyList = NEARBY_CITIES[reqCityLower] ?? [];
  return donors.filter((d) => d.discoverable !== false && compatibleGroups.includes(d.bloodGroup)).map((donor) => {
    let score = 0;
    const reasons = [];
    const isExact = donor.bloodGroup === request.bloodGroup;
    if (isExact) {
      score += 38;
      reasons.push(`Exact ${donor.bloodGroup} type`);
    } else {
      score += 24;
      reasons.push(`Compatible ${donor.bloodGroup} for ${component}`);
    }
    if (donor.available) {
      score += 25;
      reasons.push("Marked available");
    } else {
      score -= 10;
      reasons.push("Currently cooling off");
    }
    const donorCityLower = donor.city.trim().toLowerCase();
    if (donorCityLower === reqCityLower) {
      score += 20;
      reasons.push(`Same city (${donor.city})`);
    } else if (nearbyList.includes(donorCityLower)) {
      score += 12;
      reasons.push(`Nearby city (${donor.city})`);
    } else {
      score += 4;
    }
    const daysSince = donor.lastDonationIso ? daysBetween(donor.lastDonationIso) : 110;
    const eligibleWindow = daysSince >= 90;
    if (eligibleWindow) {
      score += 10;
      reasons.push("90+ day interval clear");
    }
    if (donor.verified) {
      score += 5;
      reasons.push("Verified donor");
    }
    score += Math.min(donor.donationsCount, 10) * 0.2;
    return {
      donor,
      score: Math.max(10, Math.min(100, Math.round(score))),
      matchType: isExact ? "Exact Match" : "Compatible Match",
      reasons,
      eligibleWindow
    };
  }).sort((a, b) => b.score - a.score);
}
export {
  PLASMA_COMPATIBILITY,
  RBC_COMPATIBILITY,
  getCompatibleDonorGroups,
  rankMatchingDonors
};
