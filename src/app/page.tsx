import type { Metadata } from "next";

import SmoothScroll from "@/components/smooth-scroll";
import SectionHashSync from "@/components/section-hash-sync";
import SummarySection from "@/components/sections/summary";
import Workspace from "@/components/sections/workspace";
import SkillsSection from "@/components/sections/skills";
import ProjectsSection from "@/components/sections/projects";
import CollaborateSection from "@/components/sections/collaborate";
import ContactInfoSection from "@/components/sections/contact";
import HeroSection from "@/components/sections/hero";
import ResumeSection from "@/components/sections/resume";
import { contact } from "@/data/contact";
import { config } from "@/data/config";

export const metadata: Metadata = {
  title: config.title,
  description: config.description.long,
  authors: [{ name: config.fullName }],
  alternates: { canonical: config.site },
  openGraph: {
    type: "website",
    siteName: config.fullName,
    title: config.title,
    description: config.description.short,
    url: config.site,
    images: [{
      url: config.ogImg,
      width: 1902,
      height: 860,
      alt: config.fullName + " portfolio preview",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: config.title,
    description: config.description.short,
    images: [config.ogImg],
  },
};

const owner = {
  "@type": "Person",
  "@id": config.site + "/#person",
  name: config.fullName,
  alternateName: config.username,
  jobTitle: config.role,
  url: config.site,
  image: config.portrait,
  sameAs: [contact.social.github, contact.social.linkedin],
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": config.site + "/#website",
      name: config.fullName,
      alternateName: config.username,
      url: config.site,
      author: { "@id": owner["@id"] },
    },
    {
      "@type": "ProfilePage",
      name: config.title,
      url: config.site,
      inLanguage: "en",
      description: config.description.long,
      isPartOf: { "@id": config.site + "/#website" },
      mainEntity: owner,
    },
  ],
};

export default function MainPage() {
  return (
    <SmoothScroll>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <SectionHashSync />
      <main className="canvas-overlay-mode">
        <HeroSection />
        <SummarySection />
        <Workspace />
        <SkillsSection />
        <ProjectsSection />
        <ResumeSection />
        <CollaborateSection />
        <ContactInfoSection />
      </main>
    </SmoothScroll>
  );
}
