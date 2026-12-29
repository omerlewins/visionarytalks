import type { Metadata } from "next";
import { About } from "@/components/About";
import "@/styles/about.css";
export const metadata: Metadata = {
  title: "About Us",
  description:
    "Daniel Mercer is the pen name behind Visionary Talks. How the research works, why there is a pen name, and how to send corrections.",
  alternates: { canonical: "/about/" },
};
export default function AboutPage() {
  return <About />;
}
