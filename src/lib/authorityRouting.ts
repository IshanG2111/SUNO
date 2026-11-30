import type { AuthorityRoutingSuggestion, CivicCategory } from '../types/suno';

interface RoutingDirectoryEntry {
  civicBody: string;
  department: string;
  channelLabel: string;
  channelReference: string;
  reason: string;
}

const DIRECTORY: Record<CivicCategory, RoutingDirectoryEntry> = {
  pothole: {
    civicBody: 'Municipal Corporation / PWD Road Maintenance',
    department: 'Civil Engineering & Road Repair Division',
    channelLabel: 'Official Municipal Portal / Helpline 311',
    channelReference: 'mcdonline.nic.in / Dial 155305 (Delhi) or local ULB 311',
    reason: 'Road surface damage and carriageway potholes fall under municipal road engineering.',
  },
  garbage: {
    civicBody: 'Municipal Solid Waste & Sanitation Wing',
    department: 'Swachhata & Ward Sanitation Office',
    channelLabel: 'Swachhata App / Ward Sanitation Helpline',
    channelReference: 'swachh.city / Helpline 1969',
    reason: 'Overflowing community bins and street waste dumping are handled by ward sanitation teams.',
  },
  blocked_drain: {
    civicBody: 'Municipal Drainage & Stormwater Cell',
    department: 'Desilting & Flood Control Wing',
    channelLabel: 'Ward Drainage Control Desk',
    channelReference: 'Local Municipal Drainage / Jal Board Sewer Helpline 1916',
    reason: 'Blocked roadside drains, manholes, and monsoon waterlogging require desilting crews.',
  },
  water_leak: {
    civicBody: 'Water Supply Board (e.g. DJB / BWSSB / Municipal Water)',
    department: 'Distribution Pipeline Maintenance',
    channelLabel: 'Water Emergency Helpline',
    channelReference: 'Helpline 1916 (Water Supply Maintenance)',
    reason: 'Pressurized drinking water pipe leaks fall under the local water utility.',
  },
  streetlight: {
    civicBody: 'Municipal Electrical / Street Lighting Wing',
    department: 'Street Illumination & Power Safety',
    channelLabel: 'Streetlight Fault Desk',
    channelReference: 'Municipal Electrical Toll-Free / DISCOM Fault Line 1912',
    reason: 'Non-working street lamps and exposed pole wiring are maintained by municipal electrical teams.',
  },
  footpath: {
    civicBody: 'Municipal Engineering & Pedestrian Infrastructure',
    department: 'Footpath & Public Works Cell',
    channelLabel: 'Municipal 311 / Ward Office',
    channelReference: 'Local Municipal Public Works Desk',
    reason: 'Damaged footpaths, missing slabs, and pedestrian obstructions belong to ward civil works.',
  },
  public_hazard: {
    civicBody: 'Municipal Safety / Utility Emergency Desk',
    department: 'Immediate Hazard Mitigation',
    channelLabel: 'Direct Utility / Emergency Helpline',
    channelReference: 'Dial 112 (Emergency) or 1912 (Electrical Hazard)',
    reason: 'Open manholes or live wires require direct contact with emergency/utility responders.',
  },
  other: {
    civicBody: 'Local Ward Civic Facilitation Desk',
    department: 'General Civic Grievance Cell',
    channelLabel: 'Municipal 311 Helpline',
    channelReference: 'Local Municipal Ward Office / 311',
    reason: 'General neighbourhood issues are routed through the local ward desk.',
  },
};

/**
 * Returns an honest, non-simulated authority routing suggestion for a report.
 */
export function getAuthorityRoutingSuggestion(
  category: CivicCategory,
  areaName: string,
): AuthorityRoutingSuggestion {
  const entry = DIRECTORY[category];
  return {
    civicBody: entry.civicBody,
    department: entry.department,
    reason: `${entry.reason} (Area: ${areaName})`,
    channelLabel: entry.channelLabel,
    channelReference: entry.channelReference,
    directIntegrationAvailable: false,
    honestStateNote:
      'Added to SUNO. No live municipal API integration is connected yet; use the verified channel above or attach a Collective Evidence Brief.',
  };
}
