import React from 'react';
import { ConversionTables } from '../components/ConversionTables';
import { FaqSection } from '../components/FaqSection';
import { FloatingWidgets } from '../components/FloatingWidgets';
import { Footer } from '../components/Footer';
import { HeroSection } from '../components/HeroSection';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { LiveTickerBar } from '../components/LiveTickerBar';
import { Navbar } from '../components/Navbar';
import { SeasonalOverlay } from '../components/SeasonalOverlay';
import { TrustAndReceiptsSection } from '../components/TrustAndReceiptsSection';

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#041f15] text-white">
      <SeasonalOverlay />
      <LiveTickerBar />
      <Navbar />
      <main>
        <HeroSection />
        <div className="cv-auto">
          <ConversionTables />
        </div>
        <div className="cv-auto">
          <HowItWorksSection />
        </div>
        <div className="cv-auto">
          <TrustAndReceiptsSection />
        </div>
        <div className="cv-auto">
          <FaqSection />
        </div>
      </main>
      <div className="cv-auto">
        <Footer />
      </div>
      <FloatingWidgets />
    </div>
  );
};
