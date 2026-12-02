import React, { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import RoleSections from './components/RoleSections.jsx';
import DifferentiatorBanner from './components/DifferentiatorBanner.jsx';
import DemoModal from './components/DemoModal.jsx';
import ApplyModal from './components/ApplyModal.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);

  const handleOpenDemo = () => setDemoOpen(true);
  const handleCloseDemo = () => setDemoOpen(false);

  const handleOpenApply = () => setApplyOpen(true);
  const handleCloseApply = () => setApplyOpen(false);

  return (
    <div style={{ position: 'relative', overflowX: 'hidden', backgroundColor: '#ffffff' }}>
      <Navbar onOpenDemo={handleOpenDemo} onOpenApply={handleOpenApply} />
      <main>
        <Hero onOpenDemo={handleOpenDemo} onOpenApply={handleOpenApply} />
        <RoleSections onOpenDemo={handleOpenDemo} onOpenApply={handleOpenApply} />
        <DifferentiatorBanner onOpenDemo={handleOpenDemo} onOpenApply={handleOpenApply} />
      </main>
      <Footer onOpenDemo={handleOpenDemo} onOpenApply={handleOpenApply} />
      <DemoModal isOpen={demoOpen} onClose={handleCloseDemo} />
      <ApplyModal isOpen={applyOpen} onClose={handleCloseApply} />
    </div>
  );
}
