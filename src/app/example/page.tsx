import type { Metadata } from "next";
import ExampleContent from "./ExampleContent";

export const metadata: Metadata = {
  title: "Example — One Global 3D stack check",
  robots: { index: false },
};

export default function ExamplePage() {
  return <ExampleContent />;
}
