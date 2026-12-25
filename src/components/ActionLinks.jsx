import SiteIcon from './SiteIcons.jsx';

export default function ActionLinks({ links }) {
  return <nav aria-label="Portfolio and professional links" className="card-col-right order-2 w-full lg:flex lg:flex-col lg:justify-center">
    <ul className="links-list mt-0 mb-8 flex list-none flex-col gap-5 lg:mb-0 lg:gap-6">
      {links.map((link) => <li key={link.id}><a href={link.href} target={link.external ? '_blank' : undefined} rel={link.external ? 'noopener noreferrer' : undefined} className={`magnetic-btn magnetic network-${link.id} relative flex items-center justify-center gap-3 overflow-hidden rounded-[20px] border border-[var(--glass-border)] bg-[var(--btn-bg)] px-5 py-5 font-semibold tracking-[1px] text-[var(--text)] no-underline backdrop-blur-[10px] transition lg:rounded-3xl lg:px-8 lg:py-[1.45rem] lg:text-[1.15rem]`}>
        <SiteIcon name={link.icon} className="h-5 w-5 shrink-0 lg:h-6 lg:w-6"/><span className="relative z-[1]">{link.label}</span><span className="btn-glimmer" aria-hidden="true"/>
      </a></li>)}
    </ul>
  </nav>;
}
