import { PALETTE } from "./palette";

export type StationId =
  | "about"
  | "research"
  | "projects"
  | "experience"
  | "writing"
  | "contact"
  | "gallery";

export const stations = [
  {
    id: "about",
    label: "MISSION BRIEF",
    color: PALETTE.accent.blue,
  },
  {
    id: "research",
    label: "RESEARCH TERMINAL",
    color: PALETTE.accent.cyan,
  },
  {
    id: "projects",
    label: "MISSION ARCHIVE",
    color: PALETTE.accent.sky,
  },
  {
    id: "writing",
    label: "FIELD NOTES",
    color: PALETTE.accent.amber,
  },
  {
    id: "experience",
    label: "FLIGHT LOG",
    color: PALETTE.accent.emerald,
  },
  {
    id: "contact",
    label: "COMMS RELAY",
    color: PALETTE.accent.blue,
  },
  {
    id: "gallery",
    label: "GALLERY KIOSK",
    color: PALETTE.accent.indigo,
  },
];
