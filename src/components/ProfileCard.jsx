import { useEffect, useState } from 'react';

export default function ProfileCard({ profile }) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    const phrase = profile.typingPhrases[0] || '';
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    if (motionPreference.matches) { setTyped(phrase); return undefined; }
    let index = 0;
    let deleting = false;
    let timeout;
    const tick = () => {
      if (motionPreference.matches) { setTyped(phrase); return; }
      setTyped(deleting ? phrase.slice(0, index) : phrase.slice(0, index + 1));
      if (!deleting) index += 1; else index -= 1;
      let delay = deleting ? 30 : 60;
      if (!deleting && index === phrase.length) { deleting = true; delay = 2000; }
      else if (deleting && index === 0) { deleting = false; delay = 500; }
      timeout = window.setTimeout(tick, delay + Math.random() * 40);
    };
    timeout = window.setTimeout(tick, 60);
    const motionChange = () => { clearTimeout(timeout); if (motionPreference.matches) setTyped(phrase); else { index = 0; deleting = false; timeout = window.setTimeout(tick, 60); } };
    motionPreference.addEventListener('change', motionChange);
    return () => { clearTimeout(timeout); motionPreference.removeEventListener('change', motionChange); };
  }, [profile]);
  return <header className="profile-section order-1 relative z-[2] mb-6 text-center lg:mb-5">
    <div className="avatar-outer relative mx-auto mb-8 h-[165px] w-[165px] rounded-full p-1 lg:mb-8 lg:h-[260px] lg:w-[260px]"><div className="avatar-inner relative h-full w-full overflow-hidden rounded-full border-2 border-[var(--glass-border)]"><img src={`${import.meta.env.BASE_URL}${profile.avatarPath}`} alt="Portrait of Oussama Ech-charef" width="536" height="600" loading="eager" fetchPriority="high" decoding="async" className="h-full w-full rounded-full object-cover"/></div></div>
    <h1 className="name mb-1 whitespace-nowrap font-heading text-[clamp(1.2rem,6.2vw,1.8rem)] font-extrabold tracking-[-.02em] lg:text-[2.4rem]">{profile.name}</h1>
    <h2 className="role-tag mb-2 block font-mono text-xs font-normal uppercase tracking-[4px] opacity-50 lg:text-[.85rem] lg:tracking-[5px]">{profile.role}</h2>
    {profile.location && (
      <p className="mb-4 inline-flex items-center justify-center gap-1.5 text-xs opacity-60">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 shrink-0">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
        <span>{profile.location}</span>
      </p>
    )}
    <div className="typing-box min-h-[2.8em] text-[.95rem] font-normal leading-[1.4] opacity-80 sm:min-h-[1.6em] lg:text-[1.05rem]" aria-label={profile.typingPhrases[0]}><span>{typed}</span><span className="type-cursor" aria-hidden="true"/></div>
    <p className="mx-auto mt-3 max-w-[520px] text-xs leading-6 opacity-70 lg:text-sm">
      Full-Stack Web Developer using Laravel, PHP, JavaScript, React, Kotlin, and MySQL.
    </p>
  </header>;
}
