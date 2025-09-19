import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from './AppContext';
import { Role } from '../types';

const LanguageSwitcher: React.FC = () => {
    const { state, dispatch, t } = useAppContext();

    const handleLanguageChange = (lang: 'th' | 'en') => {
        dispatch({ type: 'SET_LANGUAGE', payload: lang });
    };

    return (
        <div className="relative">
            <button className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.884 5.75 7.043 6c.16.25.071.656-.122.992a5.002 5.002 0 00-.082 4.972c.195.334.284.742.123.992-.16.25-.532.27-1.202-.24a6.012 6.012 0 01-1.912-2.706zM10 4c.465 0 .83.354.83.796v1.408c0 .442-.365.796-.83.796s-.83-.354-.83-.796V4.796C9.17 4.354 9.535 4 10 4zm-3.008 1.472c.196-.334.285-.742.123-.992-.16-.25-.532-.27-1.202.24A6.012 6.012 0 004.332 8.027a6.012 6.012 0 001.912 2.706c.67.51 1.042.49 1.202.24.16-.25.071-.656-.123-.992a5.002 5.002 0 01.082-4.972zM15.668 11.973c-.67-.51-1.042-.49-1.202-.24-.16.25-.071.656.123.992a5.002 5.002 0 01-.082 4.972c-.195.334-.284.742-.123.992.16.25.532.27 1.202-.24a6.012 6.012 0 001.912-2.706 6.012 6.012 0 00-1.912-2.706z" clipRule="evenodd" /></svg>
                <span className="ml-1 text-xs font-bold">{state.language.toUpperCase()}</span>
            </button>
            <div className="absolute right-0 mt-2 w-24 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-focus:visible transition-all">
                <button onClick={() => handleLanguageChange('th')} className={`block w-full text-left px-4 py-2 text-sm ${state.language === 'th' ? 'bg-gray-100 dark:bg-gray-700' : ''} text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700`}>
                    ไทย
                </button>
                <button onClick={() => handleLanguageChange('en')} className={`block w-full text-left px-4 py-2 text-sm ${state.language === 'en' ? 'bg-gray-100 dark:bg-gray-700' : ''} text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700`}>
                    English
                </button>
            </div>
        </div>
    );
};

const ThemeToggler: React.FC = () => {
    const { state, dispatch, t } = useAppContext();
    const toggleTheme = () => {
        dispatch({ type: 'SET_THEME', payload: state.theme === 'light' ? 'dark' : 'light' });
    };

    return (
        <button onClick={toggleTheme} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-primary-500" aria-label={t.theme.toggle}>
            {state.theme === 'light' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            )}
        </button>
    );
}

const Header: React.FC = () => {
  const { state, dispatch, t } = useAppContext();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    setIsMobileMenuOpen(false);
    navigate('/login');
  };
  
    const handleLanguageChange = (lang: 'th' | 'en') => {
        dispatch({ type: 'SET_LANGUAGE', payload: lang });
    };


  const renderNavLinks = (isMobile: boolean = false) => {
    const baseLinkClasses = isMobile
      ? "block px-3 py-2 rounded-md text-base font-medium transition-colors"
      : "text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium transition-colors";
    const activeLinkClasses = isMobile
      ? "bg-primary-600 text-white dark:bg-primary-500"
      : "text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-gray-800";
    
    const navLink = (to: string, label: string) => (
      <NavLink 
        to={to} 
        onClick={() => setIsMobileMenuOpen(false)}
        className={({ isActive }) => `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`}
      >
        {label}
      </NavLink>
    );

    const guestLinks = (
      <>
        {navLink("/", t.nav.home)}
        {navLink("/rooms", t.nav.rooms)}
        {navLink("/announcements", t.nav.announcements)}
      </>
    );

    if (state.isAuthenticated && state.user) {
      switch (state.user.role) {
        case Role.USER:
          return (
            <>
              {navLink("/dashboard", t.nav.dashboard)}
              {navLink("/book", t.nav.bookRoom)}
              {navLink("/my-bookings", t.nav.myBookings)}
              {navLink("/profile", t.nav.profile)}
            </>
          );
        case Role.STAFF:
          return (
            <>
              {navLink("/admin/dashboard", t.nav.staffDashboard)}
              {navLink("/rooms", t.nav.rooms)}
              {navLink("/announcements", t.nav.announcements)}
            </>
          );
        case Role.ADMIN:
        case Role.DEVELOPER:
          return (
            <>
              {navLink("/admin/dashboard", t.nav.adminPanel)}
              {navLink("/book", t.nav.bookRoom)}
              {navLink("/my-bookings", t.nav.myBookings)}
              {navLink("/rooms", t.nav.rooms)}
              {navLink("/announcements", t.nav.announcements)}
              {navLink("/profile", t.nav.profile)}
            </>
          );
        case Role.EXECUTIVE:
           return (
            <>
              {navLink("/admin/dashboard", t.nav.executiveView)}
              {navLink("/rooms", t.nav.rooms)}
              {navLink("/announcements", t.nav.announcements)}
            </>
          );
        default:
          return guestLinks;
      }
    }
    // Not authenticated
    return guestLinks;
  };


  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 shadow-sm sticky top-0 z-50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            {state.orgLogo ? (
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>
                <img src={state.orgLogo} alt="Organization Logo" className="h-9 w-auto max-w-[150px] sm:max-w-[200px] object-contain" />
              </Link>
            ) : (
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-xl sm:text-2xl font-bold text-primary-600 dark:text-primary-400">
                {t.appName}
              </Link>
            )}
            <div className="hidden lg:block">
              <div className="ml-10 flex items-baseline space-x-1">
                {renderNavLinks()}
              </div>
            </div>
          </div>
          <div className="hidden lg:flex items-center space-x-3">
            <div className="relative group">
                <button className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.884 5.75 7.043 6c.16.25.071.656-.122.992a5.002 5.002 0 00-.082 4.972c.195.334.284.742.123.992-.16.25-.532.27-1.202-.24a6.012 6.012 0 01-1.912-2.706zM10 4c.465 0 .83.354.83.796v1.408c0 .442-.365.796-.83.796s-.83-.354-.83-.796V4.796C9.17 4.354 9.535 4 10 4zm-3.008 1.472c.196-.334.285-.742.123-.992-.16-.25-.532-.27-1.202.24A6.012 6.012 0 004.332 8.027a6.012 6.012 0 001.912 2.706c.67.51 1.042.49 1.202.24.16-.25.071-.656-.123-.992a5.002 5.002 0 01.082-4.972zM15.668 11.973c-.67-.51-1.042-.49-1.202-.24-.16.25-.071.656.123.992a5.002 5.002 0 01-.082 4.972c-.195.334-.284.742-.123.992.16.25.532.27 1.202-.24a6.012 6.012 0 001.912-2.706 6.012 6.012 0 00-1.912-2.706z" clipRule="evenodd" /></svg>
                    <span className="ml-1 text-xs font-bold">{state.language.toUpperCase()}</span>
                </button>
                <div className="absolute right-0 mt-2 w-24 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-focus-within:visible transition-all z-10">
                    <button onClick={() => handleLanguageChange('th')} className={`block w-full text-left px-4 py-2 text-sm ${state.language === 'th' ? 'bg-gray-100 dark:bg-gray-700' : ''} text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700`}>
                        ไทย
                    </button>
                    <button onClick={() => handleLanguageChange('en')} className={`block w-full text-left px-4 py-2 text-sm ${state.language === 'en' ? 'bg-gray-100 dark:bg-gray-700' : ''} text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700`}>
                        English
                    </button>
                </div>
            </div>
            <ThemeToggler />
            {state.isAuthenticated && state.user ? (
              <div className="flex items-center space-x-4">
                <div className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">
                    {t.general.welcome}, <span className="font-medium">{state.user.firstName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-primary-500 transition-colors"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="space-x-2">
                <Link to="/login" className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 px-4 py-2 rounded-lg text-sm font-medium transition-colors">{t.nav.login}</Link>
                <Link to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors">{t.nav.register}</Link>
              </div>
            )}
          </div>
          <div className="flex items-center lg:hidden">
             <ThemeToggler />
             <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="ml-2 inline-flex items-center justify-center p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-primary-500"
                aria-controls="mobile-menu"
                aria-expanded={isMobileMenuOpen}
             >
                <span className="sr-only">Open main menu</span>
                {isMobileMenuOpen ? (
                    <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                ) : (
                    <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m4 6H4" /></svg>
                )}
             </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 dark:border-gray-800" id="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 text-gray-600 dark:text-gray-300">
                {renderNavLinks(true)}
            </div>
            <div className="pt-4 pb-3 border-t border-gray-200 dark:border-gray-700">
                {state.isAuthenticated && state.user ? (
                    <>
                        <div className="flex items-center px-5">
                            <div className="flex-shrink-0">
                                <div className="h-10 w-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold">
                                    {state.user.firstName.charAt(0)}
                                </div>
                            </div>
                            <div className="ml-3">
                                <div className="text-base font-medium text-gray-800 dark:text-white">{state.user.firstName} {state.user.lastName}</div>
                                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">{state.user.email}</div>
                            </div>
                        </div>
                        <div className="mt-3 px-2 space-y-1">
                           <button onClick={handleLogout} className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800">{t.nav.logout}</button>
                        </div>
                    </>
                ) : (
                    <div className="px-5 space-y-3">
                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-2 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-primary-600 hover:bg-primary-700">{t.nav.login}</Link>
                        <p className="mt-2 text-center text-base font-medium text-gray-500 dark:text-gray-400">
                            {t.general.or}{" "} 
                            <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="text-primary-600 dark:text-primary-400 hover:underline">
                                {t.auth.createAccountPrompt}
                            </Link>
                        </p>
                    </div>
                )}
            </div>
        </div>
      )}
    </header>
  );
};

export default Header;