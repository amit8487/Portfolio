import { useEffect, useState } from 'react';

function formatIstClock(date) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export default function TopHud({ profile }) {
  const [clock, setClock] = useState(() => formatIstClock(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(formatIstClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-[#3C4344] bg-[#191714]/95">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 sm:px-8">
        <a
          href="#hero"
          className="group flex items-center gap-2.5 text-sm font-medium tracking-tight text-[#E4E8EE] transition-colors hover:text-[#8A96A7]"
        >
          <span
            className="h-2.5 w-2.5 rounded-full bg-[#475A73] ring-1 ring-[#8A96A7]"
            aria-hidden="true"
          />
          <span>{profile?.name ?? 'Amit Kumar'}</span>
          <span className="hidden font-mono text-xs text-[#8A96A7] sm:inline">
            // {profile?.handle ?? 'amit8487'}
          </span>
        </a>

        <div
          className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#8A96A7]"
          aria-label="Current time in Indian Standard Time"
        >
          <span className="hidden sm:inline text-[#8A96A7]">IST</span>
          <span className="rounded border border-[#475A73] bg-[#3C4344] px-2.5 py-0.5 text-[#E4E8EE]">
            {clock}
          </span>
        </div>
      </div>
    </header>
  );
}
