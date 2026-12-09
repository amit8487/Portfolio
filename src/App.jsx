import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

import CustomCursor from '@/components/CustomCursor';
import GridBackground from '@/components/GridBackground';
import HeroNameMorph from '@/components/HeroNameMorph';
import Navbar from '@/components/Navbar';
import ScrollProgressBtn from '@/components/ScrollProgressBtn';
import About from '@/sections/About';
import Capabilities from '@/sections/Capabilities';
import Contact from '@/sections/Contact';
import Hero from '@/sections/Hero';
import Projects from '@/sections/Projects';
import {
  getAbout,
  getCapabilities,
  getProfile,
  getProjects,
} from '@/services/api';

gsap.registerPlugin(ScrollTrigger);

function LenisScrollTriggerBridge() {
  useLenis(() => {
    ScrollTrigger.update();
  }, []);
  return null;
}

export default function App() {
  const lenisRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [about, setAbout] = useState(null);
  const [projects, setProjects] = useState([]);
  const [capabilities, setCapabilities] = useState([]);

  useEffect(() => {
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      getProfile(),
      getAbout(),
      getProjects(),
      getCapabilities(),
    ]).then(([profileData, aboutData, projectData, capData]) => {
      if (!mounted) return;
      setProfile(profileData);
      setAbout(aboutData);
      setProjects(projectData);
      setCapabilities(capData);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.1, smoothWheel: true }}
    >
      <LenisScrollTriggerBridge />
      <GridBackground />
      <CustomCursor />

      <div className="relative z-10 min-h-screen text-white">
        <Navbar profile={profile} />
        <HeroNameMorph profile={profile} />

        <main>
          <Hero profile={profile} />
          <About about={about} />
          <Projects projects={projects} githubUrl={profile?.links?.github} />
          <Capabilities capabilities={capabilities} />
        </main>

        <Contact profile={profile} />
        <ScrollProgressBtn />
      </div>
    </ReactLenis>
  );
}
