import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Header from './Components/CommonComponents/Header';
import Sidebar from './Components/CommonComponents/Sidebar';
import HomePage from './Components/homePageComponents/HomePage';
import SearchComponent from './Components/SearchComponents/SearchComponent';
import VideoPlayer from './Components/VideoPlayer/VideoPlayer';
import ChannelPage from './Components/ChannelComponents/ChannelPage';
import PlaylistPage from './Components/PlaylistComponents/PlaylistPage';
import LibraryPage from './Components/LibraryComponents/LibraryPage';
import GlobalPlayer from './Components/Player/GlobalPlayer';
import KeyboardShortcuts from './Components/Player/KeyboardShortcuts';
import { PlayerProvider } from './Components/Player/PlayerContext';
import CommandPalette from './Components/CommandPalette/CommandPalette';
import ShortcutsDialog from './Components/CommandPalette/ShortcutsDialog';
import { EmptyState } from './Components/CommonComponents/StateViews';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const Overlays = () => {
  const overlay = useSelector((state) => state.ui.overlay);
  if (overlay === 'palette') return <CommandPalette />;
  if (overlay === 'shortcuts') return <ShortcutsDialog />;
  return null;
};

function App() {
  return (
    <BrowserRouter>
      <PlayerProvider>
        <ScrollToTop />
        <KeyboardShortcuts />
        <Header />
        <div className="app-body">
          <Sidebar />
          <main className="app-main">
            <Routes>
              <Route path='/' element={<HomePage />} />
              <Route path='/search/:searchQuery' element={<SearchComponent />} />
              <Route path='/video/:id' element={<VideoPlayer />} />
              <Route path='/channel/:id' element={<ChannelPage />} />
              <Route path='/playlist/:id' element={<PlaylistPage />} />
              <Route path='/history' element={<LibraryPage key="history" kind="history" />} />
              <Route path='/liked' element={<LibraryPage key="liked" kind="liked" />} />
              <Route path='*' element={<EmptyState title="Page not found" message="The page you're looking for doesn't exist." />} />
            </Routes>
          </main>
        </div>
        {/* Outside the routes, so playback survives navigation (it becomes the mini player). */}
        <GlobalPlayer />
        <Overlays />
      </PlayerProvider>
    </BrowserRouter>
  );
}

export default App;
