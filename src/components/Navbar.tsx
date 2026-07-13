import React, { useState, useRef, useEffect } from 'react';
import { Search, ShoppingBag, Heart, User, Menu, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  cartCount: number;
  wishlistCount: number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSearchSubmit: () => void;
}

export default function Navbar({
  currentTab,
  setTab,
  cartCount,
  wishlistCount,
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchExpanded && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchExpanded]);

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSearchSubmit();
      setIsSearchExpanded(false);
    }
  };

  const navLinks = [
    { label: 'Home', value: 'home' },
    { label: 'Shop All', value: 'shop' },
    { label: 'Our Story', value: 'about' },
    { label: 'Contact', value: 'contact' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Mobile Menu Trigger */}
          <div className="flex md:hidden">
            <button
              id="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              className="text-zinc-900 p-2 focus:outline-none"
              aria-label="Open Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Luxury Brand Typography */}
          <div className="flex-1 flex justify-center md:justify-start items-center">
            <button
              id="logo-btn"
              onClick={() => setTab('home')}
              className="text-2xl font-extrabold tracking-[0.18em] font-display text-zinc-900 flex items-center gap-1.5 focus:outline-none cursor-pointer"
            >
              WALK<span className="text-zinc-400 font-light">IN</span>
              <div className="w-1.5 h-1.5 bg-zinc-950 rounded-full mt-2 animate-pulse"></div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex space-x-8 lg:space-x-12 items-center">
            {navLinks.map((link) => (
              <button
                id={`nav-${link.value}`}
                key={link.value}
                onClick={() => setTab(link.value)}
                className={`relative text-xs uppercase tracking-[0.2em] font-display font-medium transition-colors cursor-pointer py-2 focus:outline-none ${
                  currentTab === link.value
                    ? 'text-zinc-900'
                    : 'text-zinc-400 hover:text-zinc-900'
                }`}
              >
                {link.label}
                {currentTab === link.value && (
                  <motion.div
                    layoutId="activeNavLine"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-950"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Action Buttons & Expandable Search */}
          <div className="flex-1 flex justify-end items-center space-x-2 sm:space-x-4">
            
            {/* Search Toggle */}
            <div className="relative flex items-center">
              <AnimatePresence>
                {isSearchExpanded && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 220, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="absolute right-8 top-1/2 -translate-y-1/2 overflow-hidden flex items-center"
                  >
                    <input
                      id="search-input-navbar"
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search sneakers..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleSearchKeyPress}
                      className="w-full bg-zinc-50 border border-zinc-200 text-xs py-1.5 pl-3 pr-8 rounded-none focus:outline-none focus:border-zinc-950 transition-colors"
                    />
                    {searchQuery && (
                      <button
                        id="clear-search-btn"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 text-zinc-400 hover:text-zinc-900"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                id="search-toggle-btn"
                onClick={() => {
                  if (isSearchExpanded && searchQuery.trim() !== '') {
                    onSearchSubmit();
                    setIsSearchExpanded(false);
                  } else {
                    setIsSearchExpanded(!isSearchExpanded);
                  }
                }}
                className="text-zinc-800 hover:text-zinc-950 p-2 focus:outline-none cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Wishlist Icon */}
            <button
              id="wishlist-btn"
              onClick={() => setTab('wishlist')}
              className={`relative p-2 focus:outline-none transition-colors cursor-pointer ${
                currentTab === 'wishlist' ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-950'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`w-5 h-5 ${currentTab === 'wishlist' ? 'fill-zinc-950' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-zinc-950 text-white font-mono text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold scale-90">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              id="cart-btn"
              onClick={() => setTab('cart')}
              className={`relative p-2 focus:outline-none transition-colors cursor-pointer ${
                currentTab === 'cart' ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-950'
              }`}
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute top-1 right-1 bg-zinc-950 text-white font-mono text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold scale-90"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>

            {/* User Profile */}
            <button
              id="profile-btn"
              onClick={() => setTab('profile')}
              className={`p-2 focus:outline-none transition-colors cursor-pointer ${
                currentTab === 'profile' ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-950'
              }`}
              aria-label="User Profile"
            >
              <User className="w-5 h-5" />
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40"
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-80 max-w-full bg-white z-50 flex flex-col p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center pb-6 border-b border-zinc-100">
                <span className="text-xl font-bold font-display tracking-[0.15em]">WALKIN</span>
                <button
                  id="close-mobile-menu-btn"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-zinc-400 hover:text-zinc-900 p-2 focus:outline-none"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Mobile Navigation Links */}
              <div className="flex flex-col space-y-6 mt-8">
                {navLinks.map((link) => (
                  <button
                    id={`mobile-nav-${link.value}`}
                    key={link.value}
                    onClick={() => {
                      setTab(link.value);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`text-left text-base font-display font-medium uppercase tracking-[0.15em] py-2 border-b border-transparent transition-colors ${
                      currentTab === link.value ? 'text-zinc-900 font-bold border-zinc-900' : 'text-zinc-500'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </div>

              {/* Quick links to core user functions */}
              <div className="mt-auto space-y-4 pt-6 border-t border-zinc-100">
                <button
                  id="mobile-nav-profile"
                  onClick={() => {
                    setTab('profile');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between text-zinc-700 text-xs font-display uppercase tracking-widest hover:text-zinc-950"
                >
                  My Profile <User className="w-4 h-4" />
                </button>
                <button
                  id="mobile-nav-wishlist"
                  onClick={() => {
                    setTab('wishlist');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between text-zinc-700 text-xs font-display uppercase tracking-widest hover:text-zinc-950"
                >
                  My Wishlist ({wishlistCount}) <Heart className="w-4 h-4" />
                </button>
                <div className="bg-zinc-50 p-4 mt-4">
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest mb-1 font-mono">Premium Member Benefit</p>
                  <p className="text-xs text-zinc-800 font-medium">Free courier shipping on order totals over $200</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
