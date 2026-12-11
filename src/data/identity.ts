import type { IconKey } from "../lib/iconRegistry";
import christineAvatar from "../assets/glorious-goat.jpg";
import rocketAvatar from "../assets/rocket-puncher-avatar.svg";

export type PersonaId = "christine" | "rocket";

export type Persona = {
  id: PersonaId;
  name: string;
  alias: string;
  moniker: string;
  tagline: string;
  systemLabel: string;
  roleLabel: string;
  filePath: string;
  eyebrow: string;
  bioParagraphs: string[];
  focusLine: string;
  avatar: string;
  themeColor: string;
};

export const personas: Record<PersonaId, Persona> = {
  christine: {
    id: "christine",
    name: "Christine Mosqueda",
    alias: "Tine Mosqueda",
    moniker: "Rocket Puncher",
    tagline: "Turning validated workflows into buildable product systems.",
    systemLabel: "@cmosqueda",
    roleLabel: "SYS.ANALYST",
    filePath: "cmosqueda / README",
    eyebrow: "System Analyst. AI/ML Enthusiast. Product Designer.",
    bioParagraphs: [
      "I'm Christine Mosqueda (also goes by Rocket Puncher), a System Analyst based in the Philippines. I research how people, teams, and businesses work before helping shape the product around them. By validating user needs and mapping real workflows, I turn ambiguous problems into practical requirements, system designs, and delivery plans.",
      "My work sits between product and engineering: I partner with product leads on direction, translate findings for technical teams, and support quality validation so what ships reflects what end-users actually need.",
    ],
    focusLine: "// Focus: User research, workflow design, product requirements, system mapping, and QA validation.",
    avatar: christineAvatar,
    themeColor: "#03060c",
  },
  rocket: {
    id: "rocket",
    name: "Rocket Puncher",
    alias: "RP",
    moniker: "Christine Mosqueda",
    tagline: "Charging validated workflows into orbit — research, thrust, and a clean landing for every system.",
    systemLabel: "@rocketpuncher",
    roleLabel: "FLIGHT.OPS",
    filePath: "rocket-puncher / README",
    eyebrow: "Mission Commander. Workflow Pilot. Launch Systems Engineer.",
    bioParagraphs: [
      "Rocket Puncher is the flight mode of Christine Mosqueda — same analyst, louder thrusters. I map the human terrain before ignition: user research, stakeholder telemetry, and the real paths people take through a workflow. Then I convert ambiguous signals into requirements, system designs, and launch plans.",
      "I fly between product and engineering — setting direction with product leads, translating findings for technical crews, and running quality checks so what ships actually matches what people need. Clear objectives, tight feedback loops, and no wasted fuel.",
    ],
    focusLine: "// MISSION: user research, workflow design, product requirements, system mapping, QA validation.",
    avatar: rocketAvatar,
    themeColor: "#080f1a",
  },
};

export function isPersonaId(value: string | null | undefined): value is PersonaId {
  return value === "christine" || value === "rocket";
}

export function parsePersona(value: string | null | undefined): PersonaId | null {
  if (isPersonaId(value)) return value;
  if (value === "rocket-puncher") return "rocket";
  return null;
}

export const summaryTags: { iconKey: IconKey; label: string }[] = [
  { iconKey: "search", label: "User Research" },
  { iconKey: "network", label: "Workflow Design" },
  { iconKey: "file-code", label: "System Requirements" },
  { iconKey: "check-circle", label: "QA Validation" },
];
