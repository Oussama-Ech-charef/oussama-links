import SiteIcon from './SiteIcons.jsx';

export default function SocialLinks({ links }) {
  return (
    <div className="mt-5 w-full text-left">
      <p className="m-0 mb-2 font-mono text-[11px] text-[var(--text-gray-500)]">
        <span className="text-[var(--accent)]">root@oussama:~/social$</span> ./connect.sh
      </p>
      <nav aria-label="Social links" className="grid grid-cols-3 gap-2">
        {links.map((link) => (
          <a
            key={link.id}
            href={link.href}
            aria-label={link.label}
            target={link.external ? '_blank' : undefined}
            rel={link.external ? 'noopener noreferrer' : undefined}
            className={`orb magnetic social-${link.id} flex h-11 items-center justify-center gap-2 px-3 font-mono text-[11px] font-bold uppercase tracking-[0.06em] no-underline`}
          >
            <SiteIcon name={link.icon} className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span className="hidden sm:inline">{link.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
