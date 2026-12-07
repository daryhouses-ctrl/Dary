import { useLocale } from '../../utils/LocaleContext';
import './HowItWorks.css';

export default function HowItWorks() {
  const { t } = useLocale();

  const steps = [
    { num: '1', title: t.how_step1, desc: t.how_step1_desc },
    { num: '2', title: t.how_step2, desc: t.how_step2_desc },
    { num: '3', title: t.how_step3, desc: t.how_step3_desc },
  ];

  return (
    <section className="how-section" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="how-title">{t.how_title}</h2>

        <ol className="how-steps">
          {steps.map((step) => (
            <li className="how-step" key={step.num}>
              <span className="how-step-num" aria-hidden="true">{step.num}</span>
              <h3 className="how-step-title">{step.title}</h3>
              <p className="how-step-desc">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
