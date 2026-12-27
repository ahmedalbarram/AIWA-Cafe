export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface BranchCoord {
  id: "stanley" | "sidi-gaber";
  lat: number;
  lng: number;
}

// Verified reference coordinates from Google Plus Codes / NearbyGPT:
// - Stanley (8G3F6XJ3+XGM): 31.23245, 29.953781
// - Sidi Gaber Railway Station (8G3F6W9V+P68 / NearbyGPT): 31.2192797, 29.943078
export const BRANCH_COORDS: readonly BranchCoord[] = [
  { id: "stanley", lat: 31.23245, lng: 29.953781 },
  { id: "sidi-gaber", lat: 31.2192797, lng: 29.943078 },
] as const;

export interface AlexLandmark {
  id: string;
  label: { en: string; ar: string };
  lat: number;
  lng: number;
}

// Quick-test Alexandria landmarks so reviewers without GPS can test instantly
export const ALEX_LANDMARKS: readonly AlexLandmark[] = [
  {
    id: "stanley-bridge",
    label: { en: "Stanley Bridge", ar: "كوبري ستانلي" },
    lat: 31.2351,
    lng: 29.9498,
  },
  {
    id: "sidi-gaber-station",
    label: { en: "Sidi Gaber Station", ar: "محطة سيدي جابر" },
    lat: 31.2188,
    lng: 29.9426,
  },
  {
    id: "san-stefano",
    label: { en: "San Stefano Mall", ar: "سان ستيفانو مول" },
    lat: 31.2456,
    lng: 29.9669,
  },
  {
    id: "bibliotheca",
    label: { en: "Bibliotheca Alexandrina", ar: "مكتبة الإسكندرية" },
    lat: 31.2089,
    lng: 29.9092,
  },
] as const;

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function estimateWalkMinutes(km: number): number {
  // Straight-line × 1.25 road factor at ~4.8 km/h
  return Math.max(1, Math.round(((km * 1.25) / 4.8) * 60));
}

export function estimateDriveMinutes(km: number): number {
  // Straight-line × 1.3 road factor at ~26 km/h urban Alexandria traffic
  return Math.max(2, Math.round(((km * 1.3) / 26) * 60));
}

export interface RankedBranch {
  id: "stanley" | "sidi-gaber";
  distanceKm: number;
  walkMin: number;
  driveMin: number;
  isNearest: boolean;
}

export function rankBranches(userLat: number, userLng: number): RankedBranch[] {
  const user: GeoPoint = { lat: userLat, lng: userLng };
  const list = BRANCH_COORDS.map((b) => {
    const km = haversineKm(user, b);
    return {
      id: b.id,
      distanceKm: Number(km.toFixed(2)),
      walkMin: estimateWalkMinutes(km),
      driveMin: estimateDriveMinutes(km),
      isNearest: false,
    };
  }).sort((a, b) => a.distanceKm - b.distanceKm);

  if (list.length > 0) list[0].isNearest = true;
  return list;
}
