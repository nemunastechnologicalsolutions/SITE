export type ConceptPhoto = {
  file: string;
  alt: string;
  width: number;
  height: number;
  smallWidth: number;
};

type ConceptService = {
  name: string;
  description: string;
  price?: number;
  duration?: number;
};

type Concept = {
  slug: "construction" | "detailing" | "barber";
  name: string;
  trade: string;
  headline: string;
  intro: string;
  hero: ConceptPhoto;
  detail: ConceptPhoto;
  servicesHeading: string;
  servicesIntro: string;
  services: ConceptService[];
  processHeading: string;
  process: { name: string; description: string }[];
  action: string;
  choice: string;
  extra: string;
  extras: string[];
  previewIntro: string;
  previewButton: string;
};

const photo = (file: string, alt: string, width = 1440, height = 960): ConceptPhoto => ({
  file, alt, width, height, smallWidth: 640,
});

export const concepts: Concept[] = [
  {
    slug: "construction",
    name: "Cypress Ridge",
    trade: "Residential roofing & exteriors",
    headline: "A better roof starts here.",
    intro: "From a leak you noticed yesterday to a roof you’ve been planning to replace, get a clear starting point for the work ahead.",
    hero: photo("roofing", "A house with a shingled roof and tall windows"),
    detail: photo("roofing-detail", "A roofer kneeling beside rows of terracotta roof tiles", 960, 640),
    servicesHeading: "Roofing and exterior work",
    servicesIntro: "Choose the work that best describes what you need. An inspection helps determine the right scope.",
    services: [
      { name: "Roof repair", description: "Address a leak, missing shingles, or damage confined to one area of the roof." },
      { name: "Roof replacement", description: "Plan for new roofing with attention to materials, ventilation, and water drainage." },
      { name: "Exterior renovation", description: "Scope siding, trim, and related exterior work together when they share access or timing." },
    ],
    processHeading: "What to bring to a roofing estimate",
    process: [
      { name: "Describe the issue", description: "Note where you first saw the problem, when it started, and whether it changes during rain." },
      { name: "Gather the basics", description: "If you know the roof’s approximate age or have photos from the ground, include those details in your brief." },
      { name: "Review the scope", description: "An on-site inspection can clarify materials, access, and which repairs or replacement options make sense." },
    ],
    action: "Build an estimate brief",
    choice: "Type of work",
    extra: "Project stage",
    extras: ["Planning ahead", "Ready to start", "Assessing recent damage"],
    previewIntro: "Select the work you’re considering and your current project stage. The preview shows what a roofing inquiry could include.",
    previewButton: "Preview my brief",
  },
  {
    slug: "detailing",
    name: "Apex Finish",
    trade: "Automotive detailing",
    headline: "Clean down to the details.",
    intro: "Choose an exterior refresh, a thorough interior reset, or a full detail. See what’s included before picking a package.",
    hero: photo("detailing", "A gloved hand wiping a dark blue car with a microfiber cloth"),
    detail: photo("detailing-detail", "A wheel and fender covered in soap suds", 960, 640),
    servicesHeading: "Find your detail package",
    servicesIntro: "Sample starting prices for cars. Vehicle size and condition affect the final scope.",
    services: [
      { name: "Exterior care", description: "Hand wash, wheel cleaning, exterior glass, and a protective finish.", price: 89 },
      { name: "Interior reset", description: "Vacuuming, mats, interior glass, and care for frequently touched surfaces.", price: 129 },
      { name: "Complete detail", description: "Interior Reset and Exterior Care combined in one visit.", price: 199 },
    ],
    processHeading: "Know what affects the price",
    process: [
      { name: "Vehicle size", description: "The sample estimate accounts for the extra surface area of an SUV or pickup." },
      { name: "Interior condition", description: "Call out pet hair, spills, or stains when describing the job so those areas can be scoped." },
      { name: "Paint condition", description: "A wash and protective finish cover routine care. Deep scratches and paint defects need a separate assessment." },
    ],
    action: "Estimate my detail",
    choice: "Detail package",
    extra: "Vehicle size",
    extras: ["Car", "SUV / pickup"],
    previewIntro: "Pick a package and your vehicle size for a sample starting price. Final pricing would depend on condition.",
    previewButton: "Preview my estimate",
  },
  {
    slug: "barber",
    name: "Third Chair",
    trade: "Barber studio",
    headline: "A cut that fits.",
    intro: "From a classic cut to a clean beard line, find the service that suits you and see how an appointment comes together.",
    hero: photo("barber", "Vintage barber chairs and mirrors in a dim barbershop"),
    detail: photo("barber-detail", "Clippers, scissors, and brushes arranged on a wooden counter", 960, 640),
    servicesHeading: "The service menu",
    servicesIntro: "Compare service lengths and sample prices before choosing a time.",
    services: [
      { name: "Classic cut", description: "A short consultation, a tailored cut, and a styled finish.", price: 35, duration: 35 },
      { name: "Beard trim", description: "Shape and tidy your beard and clean up the edges.", price: 20, duration: 20 },
      { name: "Cut & beard", description: "A haircut and beard service planned together in one visit.", price: 50, duration: 50 },
    ],
    processHeading: "A good visit starts with a conversation",
    process: [
      { name: "Bring a reference", description: "A photo or a quick description helps communicate length, shape, and how you wear your hair." },
      { name: "Choose the time you need", description: "Allow a longer slot if you want both a cut and a beard trim." },
      { name: "Talk through upkeep", description: "Discuss styling and how often you want to return before settling on the finish." },
    ],
    action: "Preview an appointment",
    choice: "Service",
    extra: "Sample availability",
    extras: ["Tuesday, 10:00 a.m.", "Thursday, 2:30 p.m.", "Saturday, 11:15 a.m."],
    previewIntro: "Choose a service and a sample time to see the duration and price together. The preview does not reserve an appointment.",
    previewButton: "Preview my appointment",
  },
];
