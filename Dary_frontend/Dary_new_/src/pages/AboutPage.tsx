import { useLocale } from '../utils/LocaleContext';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import WhyDary from '../components/WhyDary/WhyDary';
import CallToAction from '../components/CallToAction/CallToAction';
import aboutPhoto from '../assets/hero/hero-apartment.jpg';
import './AboutPage.css';

export default function AboutPage() {
  const { t, locale } = useLocale();
  const ar = locale === 'ar';

  return (
    <main className="about-page">
      {/* 1. Intro: words on one side, a real room on the other */}
      <header className="about-intro">
        <div className="container about-intro-grid">
          <div className="about-intro-copy">
            <h1 className="about-intro-title">{t.about_hero_title}</h1>
            <p className="about-intro-lead">{t.about_hero_subtitle}</p>
            <p className="about-intro-body">
              {ar
                ? 'بدأت داري من مشكلة يعرفها كل طالب مغترب: البحث عن سكن في مدينة جديدة، والاعتماد على منشورات متفرقة وسماسرة وصور لا تشبه الواقع. جمعنا السكن الطلابي في مكان واحد، بتفاصيل واضحة عن كل غرفة وسرير، وفريق يتابع الحجز معك.'
                : 'Dary started from a problem every student who studies away from home knows: hunting for a place in a new city through scattered posts, brokers and photos that don’t match reality. We put student housing in one place, with clear details on every room and bed, and a team that follows your booking through.'}
            </p>
          </div>
          <figure className="about-intro-photo">
            <img src={aboutPhoto} alt={ar ? 'غرفة في سكن طلابي' : 'A room in a student apartment'} />
          </figure>
        </div>
      </header>

      {/* 2. Mission & vision: two short statements */}
      <section className="about-purpose" aria-label={ar ? 'رسالتنا ورؤيتنا' : 'Mission and vision'}>
        <div className="container about-purpose-grid">
          <div className="about-purpose-item">
            <span className="about-purpose-label">{t.about_mission_label}</span>
            <h2 className="about-purpose-title">{t.about_mission_title}</h2>
            <p className="about-purpose-desc">{t.about_mission_desc}</p>
          </div>
          <div className="about-purpose-item">
            <span className="about-purpose-label">{t.about_vision_label}</span>
            <h2 className="about-purpose-title">{t.about_vision_title}</h2>
            <p className="about-purpose-desc">{t.about_vision_desc}</p>
          </div>
        </div>
      </section>

      <HowItWorks />
      <WhyDary />
      <CallToAction />
    </main>
  );
}
