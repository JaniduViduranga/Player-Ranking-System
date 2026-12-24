import type { Metadata } from "next";
import { AboutPage } from "../../features/about/AboutPage";

export const metadata: Metadata = {
  title: "About | Sabra Carrom Portal",
  description:
    "Learn about the Sabaragamuwa University carrom squad, open trials, and recent milestones.",
};

export default function About() {
  return <AboutPage />;
}
