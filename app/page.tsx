import { Loader } from "@/components/Loader";
import { ScrollMotion } from "@/components/ScrollMotion";
import { SmoothWheel } from "@/components/SmoothWheel";
import { Header } from "@/components/Header";
import { FloatingCTA } from "@/components/FloatingCTA";
import { Hero } from "@/components/Hero";
import { Philosophy } from "@/components/Philosophy";
import { Procedures } from "@/components/Procedures";
import { Protocol } from "@/components/Protocol";
import { ProtocolPlans } from "@/components/ProtocolPlans";
import { Steps } from "@/components/Steps";
import { Experience } from "@/components/Experience";
import { Results } from "@/components/Results";
import { AboutFooter } from "@/components/AboutFooter";

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <FloatingCTA />
      <main id="conteudo" className="h-screen h-dvh snap-y snap-mandatory overflow-y-scroll scroll-smooth">
        <Hero />
        <Philosophy />
        <Procedures />
        <Protocol />
        <ProtocolPlans />
        <Steps />
        <Experience />
        <Results />
        <AboutFooter />
      </main>
      <ScrollMotion />
      <SmoothWheel />
    </>
  );
}
