/*
 * Brands page content — Figma frame "Brands" (2877:1418).
 * Tags, places and The Game Junction's paragraph come from the brands' own website projects
 * (Figma repeats The Luxe Café's copy under The Game Junction). The Game Luxe and Cozy photos
 * are from there too. TO CONFIRM: The Game Junction's address (its blog says Sector 104, Noida;
 * its contact page still has a Bengaluru one).
 */

export type Brand = {
  id: string;
  name: string;
  tagline: string;
  body: string;
  image: string;
  alt: string;
  /** What's inside. from the brand's own website */
  tags: string[];
  /** Short address, beside the button */
  place?: string;
  /** Panel colours, taken from the photo. `light` = dark text on a pale panel. Hex only (the shader parses them) */
  bg: string;
  accent: string;
  light?: boolean;
  /** Part of the photo to keep when it is cropped, 0–1 from the left / top */
  focus: [number, number];
  /** Same, for the phone layout, when it needs another crop */
  focusPhone?: [number, number];
};

export const BRANDS: Brand[] = [
  {
    id: "the-luxe-cafe",
    name: "The Luxe Café",
    tagline: "Where Luxury Meets Lifestyle.",
    body: "We created The Luxe Café to bring together premium dining, elegant ambience and exceptional hospitality. A sophisticated destination designed for people who appreciate great food, comfort and memorable experiences.",
    image: "/images/brands-page/luxe-cafe.webp",
    alt: "The Luxe Café counter in black marble and brass, with a barista serving a guest",
    tags: ["Artisanal coffee", "French bakery", "Gourmet dining"],
    place: "Sector 104, Noida",
    bg: "#15100b",
    accent: "#e6bd83",
    focus: [0.5, 0.5],
  },
  {
    id: "the-game-luxe",
    name: "The Game Luxe",
    tagline: "Redefining Premium Gaming.",
    body: "We created The Game Luxe to bring a new dimension to gaming and interactive entertainment. Combining modern technology, immersive experiences and a premium atmosphere, it is designed for gaming enthusiasts and entertainment lovers.",
    image: "/images/brands-page/game-luxe-bar.webp",
    alt: "The Game Luxe bar: grey stools, a marble counter and lit bottle shelves round a “Game on, drink up” sign",
    tags: ["Arcade games", "Motion VR", "Boutique bowling", "Craft cocktails"],
    place: "Sector 104, Noida",
    bg: "#0f0b09",
    accent: "#f2a65a",
    focus: [0.85, 0.5],
    focusPhone: [0.7, 0.5],
  },
  {
    id: "the-game-junction",
    name: "The Game Junction",
    tagline: "Everyday Play, Endless Possibilities.",
    body: "We created The Game Junction to be the neighbourhood’s happiest hangout: a bright, buzzing space where arcade games, bowling lanes, VR worlds and a full food menu come together, priced so you can come back next weekend too.",
    image: "/images/brands-page/game-junction.webp",
    alt: "The Game Junction sign in neon on a brick wall",
    tags: ["150+ arcade games", "8 bowling lanes", "VR", "Soft play"],
    place: "Sector 104, Noida",
    bg: "#0c0524",
    accent: "#c79bff",
    focus: [0.4, 0.3],
  },
  {
    id: "snow-village",
    name: "Snow Village",
    tagline: "Bringing the Magic of Snow to Life.",
    body: "We created Snow Village to offer people an unforgettable winter experience. From real-snow attractions to exciting snow activities, we bring the magic of winter closer to families, children and adventure lovers.",
    image: "/images/brands-page/snow-village.webp",
    alt: "A guest sliding down a snow slope at Snow Village",
    tags: ["Snow slides", "Ice skating", "Snowball fights"],
    place: "Spectrum Metro Mall, Sector 75, Noida",
    bg: "#d8edf9",
    accent: "#0a5f9e",
    light: true,
    focus: [0.5, 0.4],
  },
  {
    id: "cozy",
    name: "Cozy – The Casual Lounge",
    tagline: "Relax. Connect. Unwind.",
    body: "We created Cozy – The Casual Lounge as a welcoming space for people to relax, socialize and enjoy quality time. With a comfortable atmosphere and casual lifestyle experience, Cozy is all about making everyday moments special.",
    image: "/images/brands-page/cozy-terrace.webp",
    alt: "Cozy’s terrace at night, with wicker chairs and lamplit murals under green arches",
    tags: ["Tandoori platters", "Signature cocktails", "Live music", "Private parties"],
    place: "Spectrum Metro Mall, Sector 75, Noida",
    bg: "#12140a",
    accent: "#ffb872",
    focus: [0.7, 0.6],
  },
];
