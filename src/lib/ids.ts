export function makeRegistrationId() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6).padEnd(6, "0");
  const time = Date.now().toString().slice(-4);
  return `EVT-${year}-${time}${rand}`; // e.g. EVT-2026-1234A1B2C3
}
