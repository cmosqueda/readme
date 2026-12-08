import { Suspense, lazy } from "react";
import { usePersona } from "../context/persona";
import IdentitySwitch from "./IdentitySwitch";
import OrbitalBanner from "./OrbitalBanner";

const ContributionGrass = lazy(() => import("./ContributionGrass"));

export default function ProfileSection() {
  const { identity } = usePersona();

  return (
    <div className="flex w-full justify-center">
      <div className="github-readme w-full max-w-5xl">
        <div className="flex items-center justify-between gap-3">
          <div className="github-readme-tab">
            <span className="github-file-icon">▤</span>
            <span>{identity.filePath}.md</span>
            <span className="orbital-tab-badge">MAIN</span>
          </div>
        </div>

        <div className="github-readme-body">
          <OrbitalBanner />

          <div className="orbital-readme-inner">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="section-kicker">{identity.eyebrow}</p>
                <h1 className="github-readme-title">
                  <IdentitySwitch />
                </h1>
              </div>
              <div className="github-quote">
                {identity.bioParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <code className="orbital-focus-line">{identity.focusLine}</code>
              </div>
            </div>
            <Suspense fallback={<div className="contribution-aquarium" aria-hidden="true" style={{ minHeight: 245 }} />}>
              <ContributionGrass />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
