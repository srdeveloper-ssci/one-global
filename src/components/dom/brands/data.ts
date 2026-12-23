/*
 * Brands page content — Figma frame "Brands" (2877:1418).
 * Figma repeats The Luxe Café's tagline and paragraph under The Game Junction: that entry is
 * a PLACEHOLDER written from facts elsewhere in the Figma (Home brand card + FAQ answer 1).
 */

export type Brand = {
  id: string;
  name: string;
  tagline: string;
  body: string;
  image: string;
  alt: string;
};

export const BRANDS: Brand[] = [
  {
    id: "the-luxe-cafe",
    name: "The Luxe Café",
    tagline: "Where Luxury Meets Lifestyle.",
    body: "We created The Luxe Café to bring together premium dining, elegant ambience and exceptional hospitality. A sophisticated destination designed for people who appreciate great food, comfort and memorable experiences.",
    image: "/images/brands-page/luxe-cafe.webp",
    alt: "The Luxe Café counter in black marble and brass, with a barista serving a guest",
  },
  {
    id: "the-game-luxe",
    name: "The Game Luxe",
    tagline: "Redefining Premium Gaming.",
    body: "We created The Game Luxe to bring a new dimension to gaming and interactive entertainment. Combining modern technology, immersive experiences and a premium atmosphere, it is designed for gaming enthusiasts and entertainment lovers.",
    image: "/images/brands-page/game-luxe.webp",
    alt: "The Game Luxe logo in white and gold on black",
  },
  {
    // PLACEHOLDER tagline + body
    id: "the-game-junction",
    name: "The Game Junction",
    tagline: "Everyday Play, Endless Possibilities.",
    body: "We created The Game Junction to make a day of play easy for everyone. An affordable arcade and food destination, it brings families and friends together over games, good food and plenty of fun.",
    image: "/images/brands-page/game-junction.webp",
    alt: "The Game Junction sign in neon on a brick wall",
  },
  {
    id: "snow-village",
    name: "Snow Village",
    tagline: "Bringing the Magic of Snow to Life.",
    body: "We created Snow Village to offer people an unforgettable winter experience. From real-snow attractions to exciting snow activities, we bring the magic of winter closer to families, children and adventure lovers.",
    image: "/images/brands-page/snow-village.webp",
    alt: "A guest sliding down a snow slope at Snow Village",
  },
  {
    id: "cozy",
    name: "Cozy – The Casual Lounge",
    tagline: "Relax. Connect. Unwind.",
    body: "We created Cozy – The Casual Lounge as a welcoming space for people to relax, socialize and enjoy quality time. With a comfortable atmosphere and casual lifestyle experience, Cozy is all about making everyday moments special.",
    image: "/images/brands-page/cozy.webp",
    alt: "Warmly lit lounge seating beneath arched wall art at Cozy",
  },
];
