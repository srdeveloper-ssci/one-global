import Faq, { type FaqItem } from "@/components/dom/home/Faq";
import { CONTACT } from "./data";

/*
 * Contact FAQ: the site's shared FAQ cards + ribbon (home/Faq) with this page's own questions
 * (Figma "Contact", y 2980 → 3900, has a plain accordion instead).
 * Figma repeats "Does One Global Hospitality offer franchises?" three times with no answer:
 * questions 3–4 and answers 2–4 are PLACEHOLDERS.
 */

const QA: FaqItem[] = [
  {
    q: "How do I book a corporate event with One Global Hospitality?",
    a: (
      <>
        Fill the enquiry form with “Corporate event” selected, or email{" "}
        <a href={CONTACT.businessHref} className="text-brand-soft underline underline-offset-2 hover:text-electric">
          {CONTACT.businessEmail}
        </a>
        . The events team shares packages across One Global Hospitality’s venues based on group size, date and budget.
      </>
    ),
  },
  {
    q: "Does One Global Hospitality offer franchises?",
    a: "Yes — choose “Franchise” as the enquiry type in the form above and our business team will share the details.",
  },
  {
    q: "Can I book a birthday party at one of your venues?",
    a: "Absolutely. Pick “Birthday party” and your preferred brand in the form, add the date and group size, and the venue team will get back to you.",
  },
  {
    q: "How do I apply for a job with One Global Hospitality?",
    a: (
      <>
        Send your CV to{" "}
        <a href={CONTACT.careersHref} className="text-brand-soft underline underline-offset-2 hover:text-electric">
          {CONTACT.careersEmail}
        </a>{" "}
        with the role or venue you are interested in.
      </>
    ),
  },
];

export default function Questions() {
  return <Faq ribbon items={QA} title="Contact Questions" />;
}
