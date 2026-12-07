import { useLocale } from '../../utils/LocaleContext';
import './WhyDary.css';

interface WhyPoint {
  title: string;
  desc: string;
  icon: React.ReactNode;
}

const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export default function WhyDary() {
  const { t } = useLocale();

  const points: WhyPoint[] = [
    {
      title: t.why_direct,
      desc: t.why_direct_desc,
      icon: (
        <svg {...iconProps}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      title: t.why_time,
      desc: t.why_time_desc,
      icon: (
        <svg {...iconProps}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      title: t.why_cost,
      desc: t.why_cost_desc,
      icon: (
        <svg {...iconProps}>
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      ),
    },
    {
      title: t.why_transparent,
      desc: t.why_transparent_desc,
      icon: (
        <svg {...iconProps}>
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
    },
  ];

  return (
    <section className="why-section" aria-labelledby="why-title">
      <div className="container">
        <h2 id="why-title" className="why-title">{t.why_title}</h2>

        <div className="why-list">
          {points.map((p) => (
            <article className="why-item" key={p.title}>
              <span className="why-item-icon" aria-hidden="true">{p.icon}</span>
              <div>
                <h3 className="why-item-title">{p.title}</h3>
                <p className="why-item-desc">{p.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
