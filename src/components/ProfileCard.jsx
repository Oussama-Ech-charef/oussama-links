import { useEffect, useState } from 'react';

export default function ProfileCard({ profile }) {
  const [typed, setTyped] = useState(profile.typingPhrases[0] || '');

  useEffect(() => {
    const phrase = profile.typingPhrases[0] || '';
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionPreference.matches) {
      setTyped(phrase);
      return undefined;
    }

    let index = 0;
    let deleting = false;
    let timeout;

    const tick = () => {
      if (motionPreference.matches) {
        setTyped(phrase);
        return;
      }
      setTyped(deleting ? phrase.slice(0, index) : phrase.slice(0, index + 1));
      if (!deleting) index += 1;
      else index -= 1;

      let delay = deleting ? 28 : 55;
      if (!deleting && index === phrase.length) {
        deleting = true;
        delay = 2200;
      } else if (deleting && index === 0) {
        deleting = false;
        delay = 500;
      }
      timeout = window.setTimeout(tick, delay + Math.random() * 30);
    };

    timeout = window.setTimeout(tick, 100);
    const motionChange = () => {
      window.clearTimeout(timeout);
      if (motionPreference.matches) {
        setTyped(phrase);
      } else {
        index = 0;
        deleting = false;
        timeout = window.setTimeout(tick, 100);
      }
    };
    motionPreference.addEventListener('change', motionChange);
    return () => {
      window.clearTimeout(timeout);
      motionPreference.removeEventListener('change', motionChange);
    };
  }, [profile]);

  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const avatarSrc = `${baseUrl}${profile.avatarPath.replace(/^\/+/, '')}`;

  return (
    <header className="profile-section relative z-[2] w-full text-left">
      {/* Terminal Profile Image Panel */}
      <div className="mb-6 overflow-hidden border border-[var(--border-red-dark)] bg-[var(--bg-archive)]" style={{ borderRadius: 'var(--radius)' }}>
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-terminal-bar)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-gray-400)]">
          <span className="truncate">root@oussama:~/profile</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--accent-green)]">
            <span className="term-led term-led--green" aria-hidden="true" />
            ONLINE
          </span>
        </div>

        <div className="mx-auto w-full max-w-[260px] p-4 sm:max-w-[300px]">
          <div className="avatar-outer relative mx-auto w-full">
            <div className="avatar-inner relative w-full overflow-hidden">
              <img
                src={avatarSrc}
                alt="Portrait of Oussama Ech-charef"
                width="536"
                height="600"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="block h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-terminal-bar)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-gray-500)]">
          <span>[ SYSTEM ] IDENTITY VERIFIED</span>
          {profile.location && <span className="text-[var(--text-gray-300)]">{profile.location}</span>}
        </div>
      </div>

      {/* Terminal Identity Output */}
      <div className="space-y-3 border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4 font-mono" style={{ borderRadius: 'var(--radius)' }}>
        <p className="m-0 text-[11px] text-[var(--text-gray-500)]">
          <span className="text-[var(--accent)]">root@oussama:~$</span> whoami
        </p>

        <div>
          <h1 className="name m-0 font-heading text-[clamp(1.6rem,4.4vw,2.6rem)] font-bold leading-none">
            {profile.name}
          </h1>
          <h2 className="role-tag m-0 mt-2 text-xs font-bold uppercase tracking-[0.18em]">
            {profile.role}
          </h2>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3">
          <p className="m-0 text-[11px] text-[var(--text-gray-500)]">
            <span className="text-[var(--accent)]">root@oussama:~$</span> ./status.sh
          </p>
          <div className="mt-1 min-h-[2.6em] text-xs leading-relaxed text-[var(--text-gray-300)] sm:text-[13px]" aria-label={profile.typingPhrases[0]}>
            <span>{typed}</span>
            <span className="type-cursor" aria-hidden="true" />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-3">
          <p className="m-0 text-[11px] text-[var(--text-gray-500)]">
            <span className="text-[var(--accent)]">root@oussama:~$</span> cat skills.txt
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {profile.technologies.slice(0, 8).map((tech) => (
              <span
                key={tech}
                className="border border-[var(--border-light)] bg-[var(--bg-card)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-gray-300)]"
                style={{ borderRadius: 'var(--radius)' }}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
