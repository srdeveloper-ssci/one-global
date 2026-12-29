import type { Metadata } from "next";
import InsightsHero from "@/components/dom/insights/Hero";
import FeaturedArticle from "@/components/dom/insights/FeaturedArticle";
import ContactHeading from "@/components/dom/insights/ContactHeading";
import Faq from "@/components/dom/home/Faq";
import EnquiryForm from "@/components/dom/contact/EnquiryForm";

export const metadata: Metadata = {
  title: "News & Insights — One Global Hospitality",
  description:
    "News, achievements and milestones from One Global Hospitality, including Aryan Dhoundiyal's recognition at the Big Dream Makers Conclave & Awards.",
};

/* Figma's second "Brands" frame (3332:1148). FAQ = Home's with its ribbon, enquiry form = Contact's; footer is shared (layout). */
export default function InsightsPage() {
  return (
    <>
      <InsightsHero />
      <FeaturedArticle />
      <Faq ribbon />
      <ContactHeading />
      {/* the form's own top padding is for the Contact page; Figma sits it closer here */}
      <div className="-mt-6 lg:-mt-[calc(57*var(--u))] lg:pb-[calc(60*var(--u))]">
        <EnquiryForm />
      </div>
    </>
  );
}
