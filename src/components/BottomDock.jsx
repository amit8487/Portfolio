import { useState } from 'react';
import { useLenis } from 'lenis/react';
import Dock from '@/components/Dock';
import {
  CodeBracketIcon,
  GitHubIcon,
  LayersIcon,
  MailIcon,
  TerminalIcon,
} from '@/components/Icons';

const SECTIONS = ['#hero', '#work', '#dsa', '#contact'];

export default function BottomDock({ githubUrl }) {
  const [activeId, setActiveId] = useState('#hero');

  const lenis = useLenis(() => {
    const marker = window.innerHeight * 0.35;
    let current = '#hero';
    for (const id of SECTIONS) {
      const el = document.querySelector(id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= marker) {
        current = id;
      }
    }
    setActiveId(prev => (prev === current ? prev : current));
  }, []);

  const navigateTo = targetId => {
    setActiveId(targetId);
    if (lenis) {
      lenis.scrollTo(targetId, {
        duration: 1.0,
        offset: targetId === '#hero' ? 0 : -64,
      });
      return;
    }
    const target = document.querySelector(targetId);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  const dockItems = [
    {
      label: '01 · Hero',
      icon: <TerminalIcon className="h-[18px] w-[18px]" />,
      active: activeId === '#hero',
      onClick: () => navigateTo('#hero'),
    },
    {
      label: '02 · Systems',
      icon: <LayersIcon className="h-[18px] w-[18px]" />,
      active: activeId === '#work',
      onClick: () => navigateTo('#work'),
    },
    {
      label: '03 · DSA Notes',
      icon: <CodeBracketIcon className="h-[18px] w-[18px]" />,
      active: activeId === '#dsa',
      onClick: () => navigateTo('#dsa'),
    },
    {
      label: '04 · Contact',
      icon: <MailIcon className="h-[18px] w-[18px]" />,
      active: activeId === '#contact',
      onClick: () => navigateTo('#contact'),
    },
    ...(githubUrl
      ? [
          { separator: true },
          {
            label: 'GitHub',
            icon: <GitHubIcon className="h-[18px] w-[18px]" />,
            onClick: () => window.open(githubUrl, '_blank', 'noopener,noreferrer'),
          },
        ]
      : []),
  ];

  return (
    <nav
      aria-label="Primary section navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-24"
    >
      <Dock
        items={dockItems}
        position="bottom"
        theme="dark"
        baseItemSize={42}
        magnification={54}
        distance={140}
        panelHeight={58}
        gap={8}
        roundness={0.38}
        bounce={false}
        accentColor="#475A73"
        className="pointer-events-auto !backdrop-blur-none !backdrop-saturate-100"
        style={{
          '--dock-panel': '#3C4344',
          '--dock-panel-edge': '#475A73',
          '--dock-panel-highlight': 'rgba(138, 150, 167, 0.16)',
          '--dock-panel-shadow': '0 16px 32px -12px rgba(25, 23, 20, 0.92)',
          '--dock-tile': '#191714',
          '--dock-tile-edge': '#475A73',
          '--dock-tile-highlight': 'rgba(138, 150, 167, 0.1)',
          '--dock-tile-shadow': 'none',
          '--dock-ink': '#E4E8EE',
          '--dock-label': '#191714',
          '--dock-label-ink': '#E4E8EE',
          '--dock-dot': '#E4E8EE',
          '--dock-separator': '#8A96A7',
        }}
      />
    </nav>
  );
}
