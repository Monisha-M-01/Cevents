import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { BookmarkProvider } from './hooks/useBookmarks';
import { ToastProvider } from './components/Toast';
import GalaxyBackground from './components/GalaxyBackground';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Feed from './pages/Feed';
import EventDetail from './pages/EventDetail';
import Bookmarks from './pages/Bookmarks';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <BookmarkProvider>
        <ToastProvider>
          <GalaxyBackground />
          <ParticleBackground />
          <div className="app-shell">
            <Navbar />
            <Routes>
              <Route path="/" element={<Feed />} />
              <Route path="/event/:id" element={<EventDetail />} />
              <Route path="/bookmarks" element={<Bookmarks />} />
            </Routes>
          </div>
        </ToastProvider>
      </BookmarkProvider>
    </BrowserRouter>
  );
}
