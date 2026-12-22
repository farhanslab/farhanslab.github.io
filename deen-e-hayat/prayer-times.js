// Prayer times for one day: Karachi method (18° / 18°), Hanafi Asr, as the app does by default for Bangladesh.
// Returns decimal hours in local time.
function prayerTimes(y, m, d, lat, lng, tz) {
  const R = Math.PI / 180, sin = a => Math.sin(a * R), cos = a => Math.cos(a * R), tan = a => Math.tan(a * R);
  const noonUtc = Date.UTC(y, m - 1, d, 12 - tz) / 864e5 - 10957.5; // days since J2000
  const sun = t => {
    const g = 357.529 + 0.98560028 * t, q = 280.459 + 0.98564736 * t;
    const L = q + 1.915 * sin(g) + 0.02 * sin(2 * g), e = 23.439 - 0.00000036 * t;
    const ra = Math.atan2(cos(e) * sin(L), cos(L)) / R / 15;
    let eq = (q / 15 - ra) % 24; if (eq > 12) eq -= 24; if (eq < -12) eq += 24;
    return { dec: Math.asin(sin(e) * sin(L)) / R, eq };
  };
  const at = (alt, dir) => { // time the sun is at this altitude; dir -1 morning, 1 afternoon
    let t = 12;
    for (let i = 0; i < 3; i++) {
      const s = sun(noonUtc + (t - 12) / 24), a = typeof alt === 'function' ? alt(s.dec) : alt;
      t = 12 + tz - lng / 15 - s.eq + dir * (dir ? Math.acos((sin(a) - sin(lat) * sin(s.dec)) / (cos(lat) * cos(s.dec))) / R / 15 : 0);
    }
    return t;
  };
  return {
    Fajr: at(-18, -1), Sunrise: at(-0.833, -1), Dhuhr: at(0, 0),
    Asr: at(dec => Math.atan(1 / (2 + tan(Math.abs(lat - dec)))) / R, 1), Maghrib: at(-0.833, 1), Isha: at(-18, 1),
  };
}
