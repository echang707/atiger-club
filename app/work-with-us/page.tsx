import type { Metadata } from "next";
import WorkWithUsClient from "./WorkWithUsClient";

const TITLE = "Work With Us";
const DESCRIPTION =
  "Tiger Club builds social infrastructure for businesses, organizations and communities: in-person experiences, lasting relationships and smart technology that help people connect and organizations grow.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/work-with-us" },
  robots: { index: true, follow: true },
  openGraph: {
    url: "/work-with-us",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function WorkWithUsPage() {
  return <WorkWithUsClient />;
}
