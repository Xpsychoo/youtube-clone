import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiMenu } from 'react-icons/fi';
import { MdHistory, MdKeyboard, MdOutlineThumbUp } from 'react-icons/md';

// Styles
import './Sidebar.scss';
import { categories } from '../../Utils/categories';
import Avatar from './Avatar';
import { openOverlay, setDrawer, setSelectedCategory } from '../../store/uiSlice';
import { useSidebarMode } from '../../Utils/hooks';
import { Brand } from './Header';

const homeItem = categories.find((item) => item.type === 'home');
const exploreItems = categories.filter((item) => item.type === 'category');
const libraryItems = [
  { name: 'History', icon: <MdHistory />, to: '/history' },
  { name: 'Liked videos', icon: <MdOutlineThumbUp />, to: '/liked' },
  { name: 'Keyboard shortcuts', icon: <MdKeyboard />, overlay: 'shortcuts' },
];

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mode = useSidebarMode();
  const isSidebar = useSelector((state) => state.ui.isSidebar);
  const isDrawerOpen = useSelector((state) => state.ui.isDrawerOpen);
  const selectedCategory = useSelector((state) => state.ui.selectedCategory);
  const subscriptions = useSelector((state) => state.library.subscriptions);

  const closeDrawer = () => dispatch(setDrawer(false));

  // Close the drawer whenever the page or layout changes.
  useEffect(() => {
    dispatch(setDrawer(false));
  }, [pathname, mode, dispatch]);

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const onKeyDown = (e) => e.key === 'Escape' && dispatch(setDrawer(false));
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen, dispatch]);

  const handleCategoryClick = (category) => {
    dispatch(setSelectedCategory(category.name));
    navigate('/');
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLibraryClick = (item) => {
    closeDrawer();
    if (item.overlay) dispatch(openOverlay(item.overlay));
    else navigate(item.to);
  };

  const renderButton = ({ key, label, icon, isActive, onClick }) => (
    <li key={key}>
      <button className={`sidebar__item ${isActive ? 'is-active' : ''}`} onClick={onClick} title={label}>
        <span className="sidebar__icon">{icon}</span>
        <span className="sidebar__label">{label}</span>
      </button>
    </li>
  );

  const renderItem = (item) =>
    renderButton({
      key: item.name,
      label: item.name === 'New' ? 'Home' : item.name,
      icon: item.icon,
      isActive: pathname === '/' && selectedCategory === item.name,
      onClick: () => handleCategoryClick(item),
    });

  const renderLibraryItem = (item) =>
    renderButton({
      key: item.name,
      label: item.name,
      icon: item.icon,
      isActive: !!item.to && pathname === item.to,
      onClick: () => handleLibraryClick(item),
    });

  const renderChannel = (sub) =>
    renderButton({
      key: sub.channelId,
      label: sub.title || 'Channel',
      icon: <Avatar src={sub.avatar} name={sub.title || '?'} size={24} />,
      isActive: pathname === `/channel/${sub.channelId}`,
      onClick: () => {
        closeDrawer();
        navigate(`/channel/${sub.channelId}`);
      },
    });

  const nav = (
    <nav className="sidebar__nav">
      <ul>
        {renderItem(homeItem)}
        {renderLibraryItem(libraryItems[0])}
      </ul>
      <div className="sidebar__divider" />
      <h4 className="sidebar__heading">You</h4>
      <ul className="sidebar__menu">{libraryItems.slice(1).map(renderLibraryItem)}</ul>
      {subscriptions.length > 0 && (
        <>
          <div className="sidebar__divider" />
          <h4 className="sidebar__heading">Subscriptions</h4>
          <ul className="sidebar__menu">{subscriptions.map(renderChannel)}</ul>
        </>
      )}
      <div className="sidebar__divider" />
      <h4 className="sidebar__heading">Explore</h4>
      <ul>{exploreItems.map(renderItem)}</ul>
      <div className="sidebar__footer">
        <p>
          YouTube Clone · Built with React by{' '}
          <a href="https://ajaychoudhary.netlify.app/" target="_blank" rel="noopener noreferrer">
            Ajay Choudhary
          </a>
        </p>
        <a className="sidebar__chai" href="https://buymeachai.in/kumarajay27" target="_blank" rel="noopener noreferrer">
          <span aria-hidden="true">☕</span> Buy me a chai
        </a>
      </div>
    </nav>
  );

  if (mode === 'overlay') {
    return (
      <>
        <div className={`sidebar-backdrop ${isDrawerOpen ? 'is-open' : ''}`} onClick={closeDrawer} />
        <aside className={`sidebar sidebar--full sidebar--drawer ${isDrawerOpen ? 'is-open' : ''}`} aria-hidden={!isDrawerOpen}>
          <div className="sidebar__drawer-head">
            <button className="icon-btn" onClick={closeDrawer} aria-label="Close menu">
              <FiMenu />
            </button>
            <Brand />
          </div>
          {nav}
        </aside>
      </>
    );
  }

  return <aside className={`sidebar ${isSidebar ? 'sidebar--full' : 'sidebar--mini'}`}>{nav}</aside>;
};

export default Sidebar;
