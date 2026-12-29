import type { Metadata } from "next";
import BrandsHero from "@/components/dom/brands/Hero";
import BrandList from "@/components/dom/brands/BrandList";
import Faq from "@/components/dom/home/Faq";

export const metadata: Metadata = {
  title: "Our Brands — One Global Hospitality",
  description:
    "Meet the brands of One Global Hospitality: The Luxe Café, The Game Luxe, The Game Junction, Snow Village and Cozy – The Casual Lounge.",
};

/* Figma frame "Brands" (2877:1418). The FAQ is Home's, with its ribbon; the footer is shared (layout). */
export default function BrandsPage() {
  return (
    <>
      <BrandsHero />
      <BrandList />
      <Faq ribbon />
    </>
  );
}
