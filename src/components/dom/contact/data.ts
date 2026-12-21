/*
 * Contact page content — Figma frame "Contact" (2913:1671).
 * Values in [square brackets] are PLACEHOLDERS in the design itself (to be supplied by the
 * client); their hrefs are placeholders too. Keep display text and hrefs in step when filling.
 */

export const CONTACT = {
  /** PLACEHOLDER: full address + PIN */
  office: ["One Global Hospitality, [Full", "address], Noida, Uttar Pradesh", "[PIN]"],
  generalEmail: "[info@domain]",
  generalHref: "mailto:info@domain", // PLACEHOLDER
  businessEmail: "[business@domain]",
  businessHref: "mailto:business@domain", // PLACEHOLDER
  careersEmail: "[careers@domain]",
  careersHref: "mailto:careers@domain", // PLACEHOLDER
  phone: "[+91 XXXXX XXXXX]",
  phoneHref: "tel:+91", // PLACEHOLDER
  hours: "[Mon–Sat, 10:00–18:00]",
  /** reply promise used in the hero + form — PLACEHOLDER: pick one */
  reply: "[24 hours / 1 working day]",
  /** PLACEHOLDER: replace the search with the office's Google Maps place link */
  mapHref: "https://www.google.com/maps/search/?api=1&query=One+Global+Hospitality+Noida",
};

export type Venue = {
  tag: string;
  name: string;
  address: string;
  phone: string;
  phoneHref?: string;
  email: string;
  emailHref?: string;
};

/* Only The Game Luxe has real details in Figma; the other two are design placeholders. */
export const VENUES: Venue[] = [
  { tag: "COFFEE & CAFÉ", name: "THE LUXE CAFÉ", address: "[Address]", phone: "[Phone]", email: "[Email]" },
  {
    tag: "ARCADE · FOOD · BAR",
    name: "GAME LUXE",
    address: "The Game Luxe, Sector 104, Noida, Uttar Pradesh 201304",
    phone: "+91 92661 58606",
    phoneHref: "tel:+919266158606",
    email: "hello@thegameluxehospitality.com",
    emailHref: "mailto:hello@thegameluxehospitality.com",
  },
  { tag: "ARCADE · FOOD · BAR", name: "GAME JUNCTION", address: "[Address]", phone: "[Phone]", email: "[Email]" },
];

export const ENQUIRY_TYPES = [
  "Venue booking",
  "Corporate event",
  "Birthday party",
  "Partnership",
  "Franchise",
  "Careers",
  "Something else",
];

export const BRANDS = ["No preference", "The Luxe Café", "The Game Luxe", "The Game Junction"];
