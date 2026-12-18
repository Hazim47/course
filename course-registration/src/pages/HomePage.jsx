import ParticleBackground from '../components/ParticleBackground.jsx';
import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import CourseIntro from '../components/CourseIntro.jsx';
import WhyJoin from '../components/WhyJoin.jsx';
import HowItWorks from '../components/HowItWorks.jsx';
import RegistrationSection from '../components/RegistrationSection.jsx';
import Instructor from '../components/Instructor.jsx';
import Footer from '../components/Footer.jsx';

export default function HomePage() {
  return (
    <div id="top" className="relative min-h-screen overflow-x-hidden">
      <ParticleBackground />
      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <CourseIntro />
          <WhyJoin />
          <HowItWorks />
          <RegistrationSection />
          <Instructor />
        </main>
        <Footer />
      </div>
    </div>
  );
}
