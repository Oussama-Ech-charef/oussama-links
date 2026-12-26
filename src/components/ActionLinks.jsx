import SiteIcon from './SiteIcons.jsx';

export default function ActionLinks({ links }) {
  return (
    <nav aria-label="Portfolio and professional links" className="card-col-right w-full text-left">
      <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[var(--text-gray-500)]">
        <span>
          <span className="text-[var(--accent)]">root@oussama:~/links$</span> ls -la
        </span>
        <span className="text-[10px] uppercase tracking-[0.08em] text-[var(--text-gray-400)]">
          {links.length} entries
        </span>
      </div>

      <ul className="links-list m-0 flex list-none flex-col gap-3 p-0">
        {links.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className={`magnetic-btn magnetic network-${link.id} flex items-center justify-between gap-4 px-5 py-4 no-underline`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <SiteIcon name={link.icon} className="h-5 w-5 shrink-0 text-[var(--accent)]" />
                <span className="flex flex-col items-start">
                  <span className="font-mono text-sm font-bold tracking-[0.08em] text-[var(--text-white)]">
                    {link.label}
                  </span>
                  <span className="font-mono text-[10px] font-normal lowercase tracking-[0.04em] text-[var(--text-gray-500)]">
                    ./{link.id}
                  </span>
                </span>
              </span>
              <span className="shrink-0 font-mono text-sm text-[var(--accent)]" aria-hidden="true">
                [ EXEC &rarr; ]
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
