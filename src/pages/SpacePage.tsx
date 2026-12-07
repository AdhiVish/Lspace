import { Navigate, useParams } from "react-router-dom";
import { BackBar } from "@/components/layout/BackBar";
import { MiniFooter } from "@/components/layout/Footer";
import { Door } from "@/components/ui/Door";
import { SpaceHero } from "@/components/space/SpaceHero";
import { FactSheet } from "@/components/space/FactSheet";
import { PlanToPlace } from "@/components/space/PlanToPlace";
import { Walkthrough } from "@/components/space/Walkthrough";
import { BuildSteps } from "@/components/space/BuildSteps";
import { NextSpace } from "@/components/space/NextSpace";
import { SPACES } from "@/data/site";

/**
 * One of the three spaces, told as a walk through it:
 * doorway hero → brief + project sheet → plan turns into the built room
 * → numbered photo walkthrough → how we build → next space → enquiry door.
 */
export default function SpacePage() {
  const { slug } = useParams();
  const i = SPACES.findIndex((s) => s.slug === slug);
  if (i < 0) return <Navigate to="/" replace />;
  const s = SPACES[i];
  const nextI = (i + 1) % SPACES.length;

  return (
    <>
      <BackBar to="/#spaces" label="Back to our spaces" />
      <SpaceHero s={s} index={i} total={SPACES.length} />
      <FactSheet s={s} />
      <PlanToPlace s={s} />
      <Walkthrough s={s} />
      <BuildSteps />
      <NextSpace next={SPACES[nextI]} n={nextI + 1} total={SPACES.length} />
      <Door tag="Your space">
        Like what you see? Let's <em>design</em> yours
      </Door>
      <MiniFooter />
    </>
  );
}
