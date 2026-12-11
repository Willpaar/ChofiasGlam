import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Services from './pages/Services';
import Reviews from './pages/Reviews';
import BookAppointment from './pages/BookAppointment';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [preselectedService, setPreselectedService] = useState('');

  function handleSelectServiceToBook(service) {
    const serviceName = typeof service === 'string' ? service : service?.name || '';
    setPreselectedService(serviceName);
    setActiveTab('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app-shell">
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="main-content">
        {activeTab === 'home' && <Home onNavigate={setActiveTab} />}
        {activeTab === 'services' && (
          <Services onSelectService={handleSelectServiceToBook} />
        )}
        {activeTab === 'reviews' && <Reviews />}
        {activeTab === 'book' && (
          <BookAppointment preselectedService={preselectedService} />
        )}
      </main>

      <footer className="site-footer">
        <p>&copy; {new Date().getFullYear()} Chofia&apos;s Glam &bull; By Appointment Only</p>
      </footer>
    </div>
  );
}