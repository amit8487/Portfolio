import { useEffect, useRef, useState } from 'react';
import MarqueeBanner from '@/components/MarqueeBanner';

const CURRENT_YEAR = new Date().getFullYear();

function LinkedInMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  );
}

function LeetCodeMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
    </svg>
  );
}

function MailMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path
        d="M3.5 6.5L12 13L20.5 6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ResumeMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path
        d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z"
        strokeLinejoin="round"
      />
      <path
        d="M14 2v5h5M12 11v6M9.5 14.5L12 17l2.5-2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowCornerIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-4 w-4 text-[#9A9A9A] transition-all duration-300 group-hover:rotate-45 group-hover:text-[#FF7425]"
      aria-hidden="true"
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Contact({ profile }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!profile) return null;

  const email = profile.email ?? 'amitpal8487@gmail.com';
  const handle = profile.handle ?? 'amit8487';
  const linkedinHref = profile.links?.linkedin ?? 'https://linkedin.com/in/amit1608';
  const githubHref = profile.links?.github ?? 'https://github.com/amit8487';
  const leetcodeHref = profile.links?.leetcode ?? 'https://leetcode.com/u/amit8487';
  const resumeHref = profile.links?.resume ?? '/Amit_Kumar_Resume.pdf';

  const availabilityText = (
    profile.availability ?? 'OPEN TO BACKEND & SYSTEMS ENGINEERING ROLES'
  ).toUpperCase();
  const locationText = (profile.location ?? 'INDIA (IST / UTC+5:30)').toUpperCase();

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement('textarea');
        input.value = email;
        input.setAttribute('readonly', '');
        input.style.position = 'absolute';
        input.style.left = '-9999px';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const linkChannels = [
    {
      id: 'linkedin',
      label: 'LINKEDIN',
      subtitle: '/in/amit1608',
      href: linkedinHref,
      icon: <LinkedInMark />,
    },
    {
      id: 'github',
      label: 'GITHUB',
      subtitle: `@${handle}`,
      href: githubHref,
      icon: <GitHubMark />,
    },
    {
      id: 'leetcode',
      label: 'LEETCODE',
      subtitle: `@${handle}`,
      href: leetcodeHref,
      icon: <LeetCodeMark />,
    },
  ];

  return (
    <footer id="contact" className="relative z-10">
      <MarqueeBanner text="LET'S CONNECT" arrow="↗" />

      <div className="mx-auto max-w-[1520px] px-6 pt-24 pb-12 md:px-12 xl:px-16">
        {/* Header Row */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7425]/40 bg-[#FF7425]/10 px-4 py-1.5 font-mono text-xs tracking-widest text-[#FF7425] uppercase">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#FF7425]"
              aria-hidden="true"
            />
            <span>CONTACT</span>
          </div>

          <h2 className="font-display mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight text-white uppercase sm:text-5xl md:text-6xl">
            LET&apos;S BUILD{' '}
            <span className="text-outline-orange">RELIABLE</span> SYSTEMS
          </h2>

          <p className="mt-4 font-mono text-xs tracking-wider text-[#9A9A9A] uppercase sm:text-sm">
            {availabilityText} &middot; {locationText}
          </p>
        </div>

        {/* Branded Contact Logo Grid (5 Columns) */}
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {linkChannels.map(channel => (
            <a
              key={channel.id}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="hover"
              className="group flex flex-col justify-between border border-white/10 bg-[#0E0E0E] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF7425]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black text-white transition-colors duration-300 group-hover:border-[#FF7425] group-hover:bg-[#FF7425]/10 group-hover:text-[#FF7425]">
                  {channel.icon}
                </span>
                <ArrowCornerIcon />
              </div>

              <div className="mt-8">
                <div className="font-display text-lg font-extrabold tracking-tight text-white uppercase transition-colors duration-300 group-hover:text-[#FF7425]">
                  {channel.label}
                </div>
                <div className="mt-1 truncate font-mono text-xs text-[#9A9A9A]">
                  {channel.subtitle}
                </div>
              </div>
            </a>
          ))}

          {/* Channel 4: Email (Copy on Card Click + Mailto Action) */}
          <div
            role="button"
            tabIndex={0}
            data-cursor="hover"
            aria-live="polite"
            aria-label={`Copy email address ${email}`}
            onClick={handleCopyEmail}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCopyEmail();
              }
            }}
            className={`group flex cursor-pointer flex-col justify-between border bg-[#0E0E0E] p-6 text-left transition-all duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] ${
              copied
                ? 'border-[#FF7425]'
                : 'border-white/10 hover:border-[#FF7425]/70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full border bg-black transition-colors duration-300 ${
                  copied
                    ? 'border-[#FF7425] bg-[#FF7425]/10 text-[#FF7425]'
                    : 'border-white/15 text-white group-hover:border-[#FF7425] group-hover:bg-[#FF7425]/10 group-hover:text-[#FF7425]'
                }`}
              >
                <MailMark />
              </span>

              <a
                href={`mailto:${email}`}
                onClick={e => e.stopPropagation()}
                data-cursor="hover"
                aria-label={`Send email to ${email}`}
                className="border border-white/15 px-2 py-1 font-mono text-[10px] tracking-widest text-[#9A9A9A] uppercase transition-colors hover:border-[#FF7425] hover:text-[#FF7425]"
              >
                MAILTO &#8599;
              </a>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-lg font-extrabold tracking-tight text-white uppercase transition-colors duration-300 group-hover:text-[#FF7425]">
                  EMAIL
                </span>
                <span
                  className={`font-mono text-[10px] tracking-widest uppercase ${
                    copied ? 'font-semibold text-[#FF7425]' : 'text-[#9A9A9A]'
                  }`}
                >
                  {copied ? 'COPIED ✓' : 'COPY'}
                </span>
              </div>
              <div className="mt-1 truncate font-mono text-xs text-[#9A9A9A]">
                {email}
              </div>
            </div>
          </div>

          {/* Channel 5: Resume PDF */}
          <a
            href={resumeHref}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
            className="group flex flex-col justify-between border border-white/10 bg-[#0E0E0E] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF7425]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black text-white transition-colors duration-300 group-hover:border-[#FF7425] group-hover:bg-[#FF7425]/10 group-hover:text-[#FF7425]">
                <ResumeMark />
              </span>
              <ArrowCornerIcon />
            </div>

            <div className="mt-8">
              <div className="font-display text-lg font-extrabold tracking-tight text-white uppercase transition-colors duration-300 group-hover:text-[#FF7425]">
                RESUME PDF
              </div>
              <div className="mt-1 font-mono text-xs text-[#9A9A9A]">
                DOWNLOAD PDF
              </div>
            </div>
          </a>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 pr-14 font-mono text-xs text-[#9A9A9A] sm:flex-row sm:items-center">
          <span>
            &copy; {CURRENT_YEAR} {(profile.name ?? 'AMIT KUMAR').toUpperCase()}
          </span>
          <span>BACKEND &amp; SYSTEMS ENGINEERING</span>
        </div>
      </div>
    </footer>
  );
}
