import { ntsEmail } from "./contact.js";
export const company = {
  name: "Nemunas Technological Solutions",
  founder: "Cali Harrison",
  legalName: "Nemunas Technological Solutions, LLC",
  domain: "https://nemunasts.com",
  tagline: "Engineering the Future.",
  location: "Louisiana, USA",
  description:
    "Nemunas Technological Solutions builds and restores websites, develops business software and automation, and produces commercial photography and video for businesses in Louisiana.",
  // Cities already named in the site's service copy. Update if the service area changes.
  serviceCities: ["Shreveport", "Bossier City"],
  knowsAbout: [
    "Website development", "Website restoration", "Custom software", "Business automation",
    "AI receptionists", "IT solutions", "Commercial photography", "Video production",
  ],
  // Official business contact details supplied by the owner.
  email: ntsEmail,
  phone: "(732) 239-3230",
  phoneE164: "+17322393230",
  address: "",
  // Approved artwork; originals are retained in public/brand.
  logo: "/brand/optimized/nts-emblem-256.webp",
  emblem: "/brand/optimized/nts-emblem-256.webp",
};
export const ventures = [
  {
    name: "AVENOR",
    logo: "/brand/optimized/avenor-512.webp",
    logoSet:
      "/brand/optimized/avenor-256.webp 256w, /brand/optimized/avenor-512.webp 512w, /brand/optimized/avenor-1024.webp 1024w",
    website: "",
    category: "Intelligent Hardware",
    status: "In development",
    description:
      "A computing infrastructure and experimental technology initiative.",
    detail:
      "AVENOR is in development. Product specifications, release dates, and commercial availability have not been announced.",
    tone: "avenor",
  },
  {
    name: "VEYRA",
    logo: "/brand/optimized/veyra-512.webp",
    logoSet:
      "/brand/optimized/veyra-256.webp 256w, /brand/optimized/veyra-512.webp 512w, /brand/optimized/veyra-1024.webp 1024w",
    website: "",
    category: "Artificial Intelligence",
    status: "Early software prototype",
    description:
      "An experimental AI initiative focused on intelligent assistance and technical automation.",
    detail:
      "VEYRA is an early prototype. This website does not connect to or depend on its backend.",
    tone: "veyra",
  },
  {
    name: "WEARESANE",
    logo: "/brand/optimized/wearesane-512.webp",
    logoSet:
      "/brand/optimized/wearesane-256.webp 256w, /brand/optimized/wearesane-512.webp 512w, /brand/optimized/wearesane-1024.webp 1024w",
    website: "https://wearesane.co/",
    category: "Creator Platform",
    status: "In development",
    description:
      "A creator-facing platform in development for portfolios, discovery, booking requests, and private client galleries.",
    detail:
      "The WEARESANE creator platform is being developed at wearesane.co. Commercial production inquiries go through WEARESANE Production & Media at Nemunas.",
    tone: "wearesane",
  },
];
