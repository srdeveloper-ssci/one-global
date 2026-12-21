import type { Metadata } from "next";
import ContactHero from "@/components/dom/contact/Hero";
import ContactDetails from "@/components/dom/contact/Details";
import EnquiryForm from "@/components/dom/contact/EnquiryForm";
import Venues from "@/components/dom/contact/Venues";
import Questions from "@/components/dom/contact/Questions";

export const metadata: Metadata = {
  title: "Contact Us — One Global Hospitality",
  description:
    "Contact One Global Hospitality in Noida, Delhi NCR: venue bookings, corporate events, birthday parties, partnerships, franchises and careers. Reach The Luxe Café, The Game Luxe and The Game Junction directly.",
};

/* Figma frame "Contact" (2913:1671). The footer is shared (layout). */
export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactDetails />
      <EnquiryForm />
      <Venues />
      <Questions />
    </>
  );
}
