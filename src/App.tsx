import React from 'react';
import { PortfolioProvider } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ExpertiseSection } from './components/ExpertiseSection';
import { EcosystemSection } from './components/EcosystemSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ToolsSection } from './components/ToolsSection';
import { AboutSection } from './components/AboutSection';
import { JourneySection } from './components/JourneySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ConfigEditorModal } from './components/ConfigEditorModal';
import { DeployGuideModal } from './components/DeployGuideModal';
import { AdminGateModal } from './components/AdminGateModal';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <div className="min-h-screen bg-[#090B0F] text-[#F1F3F6] flex flex-col">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#8B9CFF] focus:text-[#090B0F] focus:text-sm focus:font-semibold"
          >
            Skip to main content
          </a>

          <Navbar />

          <main id="main-content" className="flex-1">
            <HeroSection />
            <ExpertiseSection />
            <EcosystemSection />
            <ProjectsSection />
            <ToolsSection />
            <AboutSection />
            <JourneySection />
            <ContactSection />
          </main>

          <Footer />

          <ConfigEditorModal />
          <DeployGuideModal />
          <AdminGateModal />
        </div>
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
