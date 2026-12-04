import { google } from "googleapis";
import { candidateSlots, freeSlots, type Slot } from "./slots";

export function calendar() {
  const auth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
  auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return google.calendar({ version: "v3", auth });
}

export async function getFreeSlots(): Promise<Slot[]> {
  const candidates = candidateSlots();
  if (!candidates.length) return [];
  const res = await calendar().freebusy.query({
    requestBody: {
      timeMin: candidates[0].start,
      timeMax: candidates[candidates.length - 1].end,
      items: [{ id: "primary" }],
    },
  });
  const busy = (res.data.calendars?.primary?.busy ?? []) as Slot[];
  return freeSlots(candidates, busy);
}
