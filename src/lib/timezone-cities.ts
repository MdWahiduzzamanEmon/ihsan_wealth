/**
 * Where to reckon prayer times when a visitor does not share their location: the city their
 * device's timezone is named after (or the country's capital). Makkah's times on a clock in
 * another part of the world would be hours wrong.
 */
type City = { name: string; lat: number; lon: number };

const MAKKAH: City = { name: "Makkah", lat: 21.4225, lon: 39.8262 };

const CITIES: Record<string, City> = {
  "Asia/Dhaka": { name: "Dhaka", lat: 23.8103, lon: 90.4125 },
  "Asia/Karachi": { name: "Karachi", lat: 24.8607, lon: 67.0011 },
  "Asia/Kolkata": { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  "Asia/Calcutta": { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  "Asia/Riyadh": { name: "Riyadh", lat: 24.7136, lon: 46.6753 },
  "Asia/Dubai": { name: "Dubai", lat: 25.2048, lon: 55.2708 },
  "Asia/Kuwait": { name: "Kuwait City", lat: 29.3759, lon: 47.9774 },
  "Asia/Qatar": { name: "Doha", lat: 25.2854, lon: 51.531 },
  "Asia/Bahrain": { name: "Manama", lat: 26.2285, lon: 50.586 },
  "Asia/Muscat": { name: "Muscat", lat: 23.588, lon: 58.3829 },
  "Asia/Amman": { name: "Amman", lat: 31.9454, lon: 35.9284 },
  "Asia/Kuala_Lumpur": { name: "Kuala Lumpur", lat: 3.139, lon: 101.6869 },
  "Asia/Jakarta": { name: "Jakarta", lat: -6.2088, lon: 106.8456 },
  "Europe/Istanbul": { name: "Istanbul", lat: 41.0082, lon: 28.9784 },
  "Africa/Cairo": { name: "Cairo", lat: 30.0444, lon: 31.2357 },
  "Africa/Lagos": { name: "Lagos", lat: 6.5244, lon: 3.3792 },
  "Europe/London": { name: "London", lat: 51.5074, lon: -0.1278 },
  "America/New_York": { name: "New York", lat: 40.7128, lon: -74.006 },
  "America/Chicago": { name: "Chicago", lat: 41.8781, lon: -87.6298 },
  "America/Denver": { name: "Denver", lat: 39.7392, lon: -104.9903 },
  "America/Los_Angeles": { name: "Los Angeles", lat: 34.0522, lon: -118.2437 },
  "America/Toronto": { name: "Toronto", lat: 43.6532, lon: -79.3832 },
  "America/Vancouver": { name: "Vancouver", lat: 49.2827, lon: -123.1207 },
  "Australia/Sydney": { name: "Sydney", lat: -33.8688, lon: 151.2093 },
  "Australia/Melbourne": { name: "Melbourne", lat: -37.8136, lon: 144.9631 },
  "Europe/Berlin": { name: "Berlin", lat: 52.52, lon: 13.405 },
  "Europe/Paris": { name: "Paris", lat: 48.8566, lon: 2.3522 },
  "Europe/Amsterdam": { name: "Amsterdam", lat: 52.3676, lon: 4.9041 },
  "Europe/Rome": { name: "Rome", lat: 41.9028, lon: 12.4964 },
  "Europe/Madrid": { name: "Madrid", lat: 40.4168, lon: -3.7038 },
};

export const fallbackCity = (): City => CITIES[Intl.DateTimeFormat().resolvedOptions().timeZone] ?? MAKKAH;
