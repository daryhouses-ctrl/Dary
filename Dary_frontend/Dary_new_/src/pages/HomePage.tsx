import Hero from '../components/Hero/Hero';
import BrowseByUniversity from '../components/BrowseByUniversity/BrowseByUniversity';
import ForYou from '../components/ForYou/ForYou';
import FeaturedProperties from '../components/FeaturedProperties/FeaturedProperties';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import CallToAction from '../components/CallToAction/CallToAction';

export default function HomePage() {
  return (
    <main className="homepage">
      <Hero />
      <BrowseByUniversity />
      <ForYou variant="home" limit={3} />
      <FeaturedProperties />
      <HowItWorks />
      <CallToAction />
    </main>
  );
}
