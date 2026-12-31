/**
 * Where to reckon prayer times when a visitor does not share their location: the city their
 * device's timezone is named after, else the one whose clock is nearest to the device's. Times are
 * written on that clock, so a city far from it would be hours wrong.
 */
type City = { name: string; lat: number; lon: number };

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
  "Asia/Tokyo": { name: "Tokyo", lat: 35.6762, lon: 139.6503 },
  "Asia/Seoul": { name: "Seoul", lat: 37.5665, lon: 126.978 },
  "Asia/Singapore": { name: "Singapore", lat: 1.3521, lon: 103.8198 },
  "Asia/Hong_Kong": { name: "Hong Kong", lat: 22.3193, lon: 114.1694 },
  "Asia/Shanghai": { name: "Shanghai", lat: 31.2304, lon: 121.4737 },
  "Asia/Tehran": { name: "Tehran", lat: 35.6892, lon: 51.389 },
  "Asia/Baghdad": { name: "Baghdad", lat: 33.3152, lon: 44.3661 },
  "Asia/Kabul": { name: "Kabul", lat: 34.5553, lon: 69.2075 },
  "Asia/Tashkent": { name: "Tashkent", lat: 41.2995, lon: 69.2401 },
  "Asia/Almaty": { name: "Almaty", lat: 43.222, lon: 76.8512 },
  "Asia/Colombo": { name: "Colombo", lat: 6.9271, lon: 79.8612 },
  "Asia/Kathmandu": { name: "Kathmandu", lat: 27.7172, lon: 85.324 },
  "Asia/Yangon": { name: "Yangon", lat: 16.8409, lon: 96.1735 },
  "Asia/Bangkok": { name: "Bangkok", lat: 13.7563, lon: 100.5018 },
  "Asia/Manila": { name: "Manila", lat: 14.5995, lon: 120.9842 },
  "Asia/Brunei": { name: "Bandar Seri Begawan", lat: 4.9031, lon: 114.9398 },
  "Asia/Makassar": { name: "Makassar", lat: -5.1477, lon: 119.4327 },
  "Asia/Jayapura": { name: "Jayapura", lat: -2.5916, lon: 140.669 },
  "Asia/Kuching": { name: "Kuching", lat: 1.5533, lon: 110.3592 },
  "Asia/Beirut": { name: "Beirut", lat: 33.8938, lon: 35.5018 },
  "Asia/Damascus": { name: "Damascus", lat: 33.5138, lon: 36.2765 },
  "Asia/Gaza": { name: "Gaza", lat: 31.5017, lon: 34.4668 },
  "Asia/Hebron": { name: "Hebron", lat: 31.5326, lon: 35.0998 },
  "Asia/Jerusalem": { name: "Jerusalem", lat: 31.7683, lon: 35.2137 },
  "Asia/Aden": { name: "Sanaa", lat: 15.3694, lon: 44.191 },
  "Indian/Maldives": { name: "Male", lat: 4.1755, lon: 73.5093 },
  "Africa/Casablanca": { name: "Casablanca", lat: 33.5731, lon: -7.5898 },
  "Africa/Algiers": { name: "Algiers", lat: 36.7538, lon: 3.0588 },
  "Africa/Tunis": { name: "Tunis", lat: 36.8065, lon: 10.1815 },
  "Africa/Tripoli": { name: "Tripoli", lat: 32.8872, lon: 13.1913 },
  "Africa/Khartoum": { name: "Khartoum", lat: 15.5007, lon: 32.5599 },
  "Africa/Nairobi": { name: "Nairobi", lat: -1.2921, lon: 36.8219 },
  "Africa/Johannesburg": { name: "Johannesburg", lat: -26.2041, lon: 28.0473 },
  "Europe/Moscow": { name: "Moscow", lat: 55.7558, lon: 37.6173 },
  "Europe/Brussels": { name: "Brussels", lat: 50.8503, lon: 4.3517 },
  "Europe/Vienna": { name: "Vienna", lat: 48.2082, lon: 16.3738 },
  "Europe/Stockholm": { name: "Stockholm", lat: 59.3293, lon: 18.0686 },
  "Europe/Oslo": { name: "Oslo", lat: 59.9139, lon: 10.7522 },
  "Europe/Copenhagen": { name: "Copenhagen", lat: 55.6761, lon: 12.5683 },
  "Europe/Zurich": { name: "Zurich", lat: 47.3769, lon: 8.5417 },
  "Europe/Dublin": { name: "Dublin", lat: 53.3498, lon: -6.2603 },
  "Europe/Lisbon": { name: "Lisbon", lat: 38.7223, lon: -9.1393 },
  "Europe/Athens": { name: "Athens", lat: 37.9838, lon: 23.7275 },
  "Europe/Warsaw": { name: "Warsaw", lat: 52.2297, lon: 21.0122 },
  "America/Sao_Paulo": { name: "Sao Paulo", lat: -23.5505, lon: -46.6333 },
  "America/Phoenix": { name: "Phoenix", lat: 33.4484, lon: -112.074 },
  "America/Halifax": { name: "Halifax", lat: 44.6488, lon: -63.5752 },
  "America/Edmonton": { name: "Edmonton", lat: 53.5461, lon: -113.4938 },
  "America/Winnipeg": { name: "Winnipeg", lat: 49.8951, lon: -97.1384 },
  "Australia/Brisbane": { name: "Brisbane", lat: -27.4698, lon: 153.0251 },
  "Australia/Perth": { name: "Perth", lat: -31.9505, lon: 115.8605 },
  "Pacific/Auckland": { name: "Auckland", lat: -36.8485, lon: 174.7633 },
  "Australia/Adelaide": { name: "Adelaide", lat: -34.9285, lon: 138.6007 },
  "Australia/Darwin": { name: "Darwin", lat: -12.4634, lon: 130.8456 },
  "America/St_Johns": { name: "St. John's", lat: 47.5615, lon: -52.7126 },
  "America/Anchorage": { name: "Anchorage", lat: 61.2181, lon: -149.9003 },
  "Pacific/Honolulu": { name: "Honolulu", lat: 21.3099, lon: -157.8581 },
  "Europe/Helsinki": { name: "Helsinki", lat: 60.1699, lon: 24.9384 },
};

/** For a timezone not listed above: the chosen country's main city. */
const BY_COUNTRY: Record<string, string> = {
  BD: "Asia/Dhaka", PK: "Asia/Karachi", IN: "Asia/Kolkata", SA: "Asia/Riyadh", AE: "Asia/Dubai", KW: "Asia/Kuwait", QA: "Asia/Qatar",
  BH: "Asia/Bahrain", OM: "Asia/Muscat", JO: "Asia/Amman", MY: "Asia/Kuala_Lumpur", ID: "Asia/Jakarta", TR: "Europe/Istanbul",
  EG: "Africa/Cairo", NG: "Africa/Lagos", GB: "Europe/London", US: "America/New_York", CA: "America/Toronto", AU: "Australia/Sydney", EU: "Europe/Berlin",
};

/** Older names that some devices still report. */
const ALIASES: Record<string, string> = { "Asia/Katmandu": "Asia/Kathmandu", "Asia/Rangoon": "Asia/Yangon" };

/** How many minutes a zone's clock is from the device's, the short way round the day. */
function clockGap(now: Date, timeZone: string) {
  const there = Date.parse(`${now.toLocaleString("sv-SE", { timeZone }).replace(" ", "T")}Z`);
  const apart = Math.abs(Math.round((there - now.getTime()) / 60000) + now.getTimezoneOffset()) % 1440;
  return Math.min(apart, 1440 - apart);
}

/** The listed city nearest the device's clock. Among equals: its own zone, the chosen country's, its region's. */
export function fallbackCity(country: string): City {
  const now = new Date();
  const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const here = ALIASES[own] ?? own;
  const all = Object.keys(CITIES);
  const region = `${here.split("/")[0]}/`;
  const [first, ...rest] = [here, BY_COUNTRY[country], ...all.filter((z) => z.startsWith(region)), ...all].filter((z): z is string => !!z && z in CITIES);
  return CITIES[rest.reduce((best, z) => (clockGap(now, z) < clockGap(now, best) ? z : best), first)];
}
