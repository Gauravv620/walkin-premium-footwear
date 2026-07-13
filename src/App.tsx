import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Heart,
  Search,
  ArrowRight,
  Trash2,
  Plus,
  Minus,
  Star,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Clock,
  Check,
  Truck,
  ArrowLeft,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  User,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Data and Types
import { Product, CartItem, WishlistItem, Coupon, Order, UserProfile } from './types';
import { PRODUCTS, COUPONS, DEFAULT_USER, DEFAULT_ORDERS, TESTIMONIALS } from './data';

// Custom Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import ProductGallery from './components/ProductGallery';
import CheckoutFlow from './components/CheckoutFlow';
import ProfileScreen from './components/ProfileScreen';

export default function App() {
  // Navigation State
  const [currentTab, setTab] = useState<string>('home'); // home | shop | about | contact | cart | wishlist | profile | details | checkout | order-confirmation
  
  // Store States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');

  // Product Selection Customizers
  const [activeSize, setActiveSize] = useState<number>(9);
  const [activeColor, setActiveColor] = useState<{ name: string; hex: string }>({ name: 'Pure White', hex: '#FFFFFF' });
  const [activeQuantity, setActiveQuantity] = useState<number>(1);
  const [addToCartSuccess, setAddToCartSuccess] = useState<boolean>(false);

  // Checkout Coupons State
  const [couponInput, setCouponInput] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string>('');

  // User Auth & History States
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true); // default to logged in for immediate premium demo experience
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER);
  const [orders, setOrders] = useState<Order[]>(DEFAULT_ORDERS);

  // Contact Page Form
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Category listing mapping helper
  const categories = [
    { value: 'all', label: 'All Sneakers' },
    { value: 'streetwear', label: 'Streetwear Classics' },
    { value: 'performance', label: 'Performance Tech' },
    { value: 'classic', label: 'Retro Milled' },
    { value: 'minimalist', label: 'Minimalist Courts' },
  ];

  // Calculated Order Totals
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.minSpend && cartSubtotal < appliedCoupon.minSpend) {
      return 0; // Does not qualify
    }
    if (appliedCoupon.discountType === 'percentage') {
      return (cartSubtotal * appliedCoupon.value) / 100;
    }
    return appliedCoupon.value; // fixed amount
  }, [appliedCoupon, cartSubtotal]);

  const shippingCost = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    if (appliedCoupon?.code === 'FREESHIP') return 0;
    return cartSubtotal >= 200 ? 0 : 15; // Free shipping above $200
  }, [cartSubtotal, appliedCoupon]);

  const cartTotal = useMemo(() => {
    const calculated = cartSubtotal - discountAmount + shippingCost;
    return calculated < 0 ? 0 : calculated;
  }, [cartSubtotal, discountAmount, shippingCost]);

  // Handle applied coupons verification
  const handleApplyCoupon = () => {
    setCouponError('');
    const sanitized = couponInput.trim().toUpperCase();
    
    if (!sanitized) return;

    const coupon = COUPONS.find((c) => c.code === sanitized);
    if (!coupon) {
      setCouponError('Invalid coupon code.');
      return;
    }

    if (coupon.minSpend && cartSubtotal < coupon.minSpend) {
      setCouponError(`Min spend of $${coupon.minSpend} required for this coupon.`);
      return;
    }

    setAppliedCoupon(coupon);
    setCouponInput('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  // Product Filter Logic
  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];

    // Filter by search text
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Sort products
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [searchQuery, selectedCategory, sortBy]);

  // Navbar Quick Search Redirection
  const handleNavbarSearch = () => {
    setTab('shop');
  };

  // Cart Management
  const handleAddToCart = (product: Product, size: number, color: { name: string; hex: string }, quantity = 1) => {
    const itemUniqueId = `${product.id}-${size}-${color.name}`;
    
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === itemUniqueId);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prevCart, { id: itemUniqueId, product, size, color, quantity }];
      }
    });

    setAddToCartSuccess(true);
    setTimeout(() => setAddToCartSuccess(false), 3000);
  };

  const handleUpdateCartQty = (id: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  // Wishlist Toggle
  const handleToggleWishlist = (product: Product) => {
    setWishlist((prevWishlist) => {
      const isExist = prevWishlist.some((item) => item.product.id === product.id);
      if (isExist) {
        return prevWishlist.filter((item) => item.product.id !== product.id);
      } else {
        return [...prevWishlist, { product }];
      }
    });
  };

  const isProductWishlisted = (productId: string) => {
    return wishlist.some((item) => item.product.id === productId);
  };

  // Profile Management
  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
  };

  const handleUserLogin = () => {
    setIsLoggedIn(true);
    setUserProfile(DEFAULT_USER);
  };

  const handleUserLogout = () => {
    setIsLoggedIn(false);
    setOrders([]);
  };

  // Checkout Finish Placement
  const handleCompleteOrder = (shippingAddress: Order['shippingAddress'], paymentMethod: string) => {
    const mockOrderId = `WK-${Math.floor(10000 + Math.random() * 90000)}-US`;
    
    const newOrder: Order = {
      id: mockOrderId,
      date: new Date().toISOString().split('T')[0],
      items: cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color.name,
        image: item.product.images[0],
      })),
      subtotal: cartSubtotal,
      discount: discountAmount,
      shipping: shippingCost,
      total: cartTotal,
      status: 'Processing',
      shippingAddress,
      paymentMethod,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setLastPlacedOrder(newOrder);
    setCart([]); // Clear Cart
    setAppliedCoupon(null);
    setTab('order-confirmation');
  };

  // Custom Detail Selector
  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setActiveSize(product.sizes[0] || 9);
    setActiveColor(product.colors[0]);
    setActiveQuantity(1);
    setTab('details');
  };

  // Contact Form Submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email) {
      setContactSubmitted(true);
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setContactSubmitted(false), 5000);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      
      {/* Responsive Header Navbar */}
      <Navbar
        currentTab={currentTab}
        setTab={setTab}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        wishlistCount={wishlist.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={handleNavbarSearch}
      />

      {/* Main Body Grid with page routers */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <AnimatePresence mode="wait">
          
          {/* HOME VIEW */}
          {currentTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-20"
            >
              {/* Hero Banner Section */}
              <section className="relative h-[650px] flex items-center bg-zinc-950 overflow-hidden text-white">
                <div className="absolute inset-0 z-0 opacity-40">
                  <img
                    src="/src/assets/images/walkin_hero_banner_1783963171241.jpg"
                    alt="Walkin Premium Spotlight Banner"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {/* Gradient shadows */}
                <div className="absolute inset-0 bg-linear-to-r from-zinc-950 via-zinc-950/70 to-transparent z-10" />

                <div className="relative z-20 max-w-2xl px-6 sm:px-12 space-y-6">
                  <span className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-zinc-400 font-mono flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-zinc-100" /> Private Collection Release
                  </span>
                  <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-display leading-[1.05]">
                    WALKIN <br />
                    <span className="text-zinc-300 font-light">ZENITH HIGH</span>
                  </h1>
                  <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-light">
                    The absolute pinnacle of luxury footwear engineering. Featuring buttery milled calfskin upper collars, polished hardware lace lockers, and responsive dual-midsole energy return cores.
                  </p>
                  
                  <div className="pt-4 flex flex-col sm:flex-row gap-4">
                    <button
                      id="hero-shop-btn"
                      onClick={() => handleSelectProduct(PRODUCTS[0])}
                      className="bg-white text-zinc-950 px-8 py-4 text-xs font-display font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors cursor-pointer flex items-center justify-center gap-2 group"
                    >
                      Explore Zenith High
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </button>
                    <button
                      id="hero-all-btn"
                      onClick={() => {
                        setSelectedCategory('all');
                        setTab('shop');
                      }}
                      className="border border-white/50 text-white px-8 py-4 text-xs font-display font-bold uppercase tracking-widest hover:bg-white/10 hover:border-white transition-colors cursor-pointer"
                    >
                      Shop All Sneakers
                    </button>
                  </div>
                </div>
              </section>

              {/* Grid categories launcher */}
              <section className="space-y-6">
                <div className="text-center">
                  <h2 className="text-xs uppercase tracking-[0.25em] font-display text-zinc-400">Class of Footwear</h2>
                  <h3 className="text-2xl font-display font-extrabold text-zinc-900 tracking-tight">Curated Frameworks</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div
                    id="cat-card-streetwear"
                    onClick={() => { setSelectedCategory('streetwear'); setTab('shop'); }}
                    className="relative h-64 bg-zinc-950 flex items-end p-6 overflow-hidden group cursor-pointer border border-zinc-100"
                  >
                    <div className="absolute inset-0 opacity-50 group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="/src/assets/images/walkin_streetwear_lifestyle_1783963193879.jpg"
                        alt="Streetwear Category"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent z-10" />
                    <div className="relative z-20 space-y-1">
                      <p className="text-[9px] uppercase font-mono text-zinc-400">Tactical & Avant-garde</p>
                      <h4 className="text-base font-display font-bold text-white uppercase tracking-wider">Streetwear Icons</h4>
                    </div>
                  </div>

                  <div
                    id="cat-card-performance"
                    onClick={() => { setSelectedCategory('performance'); setTab('shop'); }}
                    className="relative h-64 bg-zinc-950 flex items-end p-6 overflow-hidden group cursor-pointer border border-zinc-100"
                  >
                    <div className="absolute inset-0 opacity-50 group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="https://images.unsplash.com/photo-1514989940723-e8e5163ccbe8?q=80&w=600&auto=format&fit=crop"
                        alt="Performance Tech"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent z-10" />
                    <div className="relative z-20 space-y-1">
                      <p className="text-[9px] uppercase font-mono text-zinc-400">Carbon Propulsive</p>
                      <h4 className="text-base font-display font-bold text-white uppercase tracking-wider">Performance Runners</h4>
                    </div>
                  </div>

                  <div
                    id="cat-card-minimalist"
                    onClick={() => { setSelectedCategory('minimalist'); setTab('shop'); }}
                    className="relative h-64 bg-zinc-950 flex items-end p-6 overflow-hidden group cursor-pointer border border-zinc-100"
                  >
                    <div className="absolute inset-0 opacity-50 group-hover:scale-105 transition-transform duration-700">
                      <img
                        src="https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=600&auto=format&fit=crop"
                        alt="Minimalist Suede"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent z-10" />
                    <div className="relative z-20 space-y-1">
                      <p className="text-[9px] uppercase font-mono text-zinc-400">Premium Leather & Suede</p>
                      <h4 className="text-base font-display font-bold text-white uppercase tracking-wider">Minimalist Courts</h4>
                    </div>
                  </div>
                </div>
              </section>

              {/* Trending Sneaker Highlight Grid */}
              <section className="space-y-8">
                <div className="flex flex-col sm:flex-row items-baseline justify-between gap-4 border-b border-zinc-100 pb-4">
                  <div>
                    <h2 className="text-xs uppercase tracking-[0.2em] font-display text-zinc-400">Trending Now</h2>
                    <h3 className="text-xl sm:text-2xl font-display font-extrabold text-zinc-950 tracking-tight">Trending Silhouettes</h3>
                  </div>
                  <button
                    id="trending-viewall-btn"
                    onClick={() => { setSelectedCategory('all'); setTab('shop'); }}
                    className="text-xs uppercase tracking-widest font-display font-bold text-zinc-950 hover:text-zinc-500 transition-colors flex items-center gap-1.5 focus:outline-none cursor-pointer"
                  >
                    View Entire Catalog <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {PRODUCTS.filter(p => p.isTrending).map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={handleSelectProduct}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={isProductWishlisted(product.id)}
                      onQuickAdd={handleAddToCart}
                    />
                  ))}
                </div>
              </section>

              {/* Immersive Brand Story Banner */}
              <section className="bg-zinc-50 py-16 px-6 sm:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                <div className="md:col-span-5 space-y-5">
                  <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400">Brand Manifesto</span>
                  <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-zinc-950 tracking-tight leading-tight">
                    Crafted without speed, designed without compromise.
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-light">
                    At Walkin, we discard the wasteful schedules of mass fast fashion. Every silhouette is drawn by hand, engineered with state-of-the-art polymer research, and assembled inside certified carbon-neutral workshops. We partner exclusively with gold-rated Italian tanneries that recycle 98% of tanning fluid streams.
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-light">
                    Our shoes are built with thick cork-lined footbeds that naturally mold to your unique step geometry over time. The longer you walk, the more comfortable they become.
                  </p>
                  <div className="pt-2">
                    <button
                      id="home-story-btn"
                      onClick={() => setTab('about')}
                      className="text-xs uppercase tracking-widest font-display font-bold border-b border-zinc-950 text-zinc-950 py-1 hover:text-zinc-500 hover:border-zinc-400 transition-colors cursor-pointer"
                    >
                      Our Complete Story
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7 grid grid-cols-2 gap-4">
                  <div className="bg-white p-4 border border-zinc-200/60 space-y-2">
                    <span className="text-2xl font-display font-extrabold text-zinc-900">01</span>
                    <h4 className="text-xs uppercase tracking-widest font-display font-bold text-zinc-900">Premium Leather Only</h4>
                    <p className="text-[11px] text-zinc-500 leading-normal">Milled calfskin, full-grain linings, and split-suedes sourced exclusively from certified ethical European farms.</p>
                  </div>
                  <div className="bg-white p-4 border border-zinc-200/60 space-y-2">
                    <span className="text-2xl font-display font-extrabold text-zinc-900">02</span>
                    <h4 className="text-xs uppercase tracking-widest font-display font-bold text-zinc-900">Responsive Core</h4>
                    <p className="text-[11px] text-zinc-500 leading-normal">Integrated polymer flight cushion plates that return up to 74% of energy with zero bottom-out.</p>
                  </div>
                  <div className="bg-white p-4 border border-zinc-200/60 space-y-2">
                    <span className="text-2xl font-display font-extrabold text-zinc-900">03</span>
                    <h4 className="text-xs uppercase tracking-widest font-display font-bold text-zinc-900">Eco Frameworks</h4>
                    <p className="text-[11px] text-zinc-500 leading-normal">Outsoles derived from natural tree sap rubber and recycled industrial tire scrap aggregates.</p>
                  </div>
                  <div className="bg-white p-4 border border-zinc-200/60 space-y-2">
                    <span className="text-2xl font-display font-extrabold text-zinc-900">04</span>
                    <h4 className="text-xs uppercase tracking-widest font-display font-bold text-zinc-900">Zero Branding</h4>
                    <p className="text-[11px] text-zinc-500 leading-normal">Stripped of loud billboards. Walkin sneakers whisper quality through shape, silhouette, and craft.</p>
                  </div>
                </div>
              </section>

              {/* Testimonials Block */}
              <section className="space-y-8 py-4">
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <h2 className="text-xs uppercase tracking-[0.25em] font-display text-zinc-400">The Walkin Orbit</h2>
                  <h3 className="text-2xl font-display font-extrabold text-zinc-950 tracking-tight">Verified Comfort Summaries</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {TESTIMONIALS.map((test, idx) => (
                    <div key={idx} className="bg-white border border-zinc-100 p-6 flex flex-col justify-between space-y-6">
                      <div className="flex gap-1">
                        {[...Array(test.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-zinc-900 text-zinc-900" />
                        ))}
                      </div>
                      <blockquote className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-light italic">
                        "{test.quote}"
                      </blockquote>
                      <div>
                        <cite className="not-italic text-xs font-bold text-zinc-900 block">{test.author}</cite>
                        <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">{test.title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

            </motion.div>
          )}

          {/* SHOP ALL VIEW */}
          {currentTab === 'shop' && (
            <motion.div
              key="shop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Shop Header banner */}
              <div className="bg-zinc-950 text-white p-10 flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-zinc-800">
                <div className="space-y-2 max-w-lg">
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold uppercase tracking-wider">The Walkin Catalog</h1>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Filter by dynamic category frames or sorting sequences. Each shoe is manufactured in limited volumes.
                  </p>
                </div>
                <div className="bg-white/10 px-4 py-2 font-mono text-[10px] tracking-widest uppercase border border-white/20">
                  Total Items: {PRODUCTS.length} Models
                </div>
              </div>

              {/* Advanced Filter controls bar */}
              <div className="bg-zinc-50 border border-zinc-150 p-4 sm:p-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                
                {/* Category Pills */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      id={`shop-filter-${cat.value}`}
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-display border transition-all cursor-pointer ${
                        selectedCategory === cat.value
                          ? 'bg-zinc-950 border-zinc-950 text-white font-bold'
                          : 'bg-white border-zinc-200 text-zinc-500 hover:border-zinc-400 hover:text-zinc-900'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Search and Sort controls */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex items-center">
                    <Search className="absolute left-3 w-3.5 h-3.5 text-zinc-400" />
                    <input
                      id="shop-search-input"
                      type="text"
                      placeholder="Search catalog..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-white border border-zinc-200 text-xs py-2 pl-9 pr-4 w-full sm:w-56 focus:outline-none focus:border-zinc-950 rounded-none"
                    />
                  </div>

                  <select
                    id="shop-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white border border-zinc-200 text-xs py-2 px-3 focus:outline-none focus:border-zinc-950 rounded-none cursor-pointer"
                  >
                    <option value="featured">Best Matches</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>

              {/* Grid or Empty state */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 space-y-4 max-w-md mx-auto">
                  <AlertCircle className="w-12 h-12 text-zinc-300 mx-auto" />
                  <h3 className="font-display font-bold text-base text-zinc-900 uppercase tracking-wider">No Matches Found</h3>
                  <p className="text-xs text-zinc-500">
                    We couldn't find any products matching your specific search parameters or filters.
                  </p>
                  <button
                    id="clear-filters-btn"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSortBy('featured');
                    }}
                    className="bg-zinc-950 text-white px-6 py-3 text-[11px] uppercase tracking-widest font-display font-bold hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={handleSelectProduct}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={isProductWishlisted(product.id)}
                      onQuickAdd={handleAddToCart}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* SNEAKER PRODUCT DETAILS VIEW */}
          {currentTab === 'details' && selectedProduct && (
            <motion.div
              key="details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              {/* Back to catalog linkage */}
              <button
                id="details-back-btn"
                onClick={() => setTab('shop')}
                className="text-xs uppercase tracking-widest font-display font-bold text-zinc-500 hover:text-zinc-950 flex items-center gap-1.5 focus:outline-none cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                
                {/* Left Column: Product Gallery */}
                <div className="lg:col-span-7">
                  <ProductGallery
                    images={selectedProduct.images}
                    productName={selectedProduct.name}
                  />
                </div>

                {/* Right Column: Customizer Details Panel */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="space-y-2 border-b border-zinc-100 pb-4">
                    <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">
                      {selectedProduct.category}
                    </span>
                    <div className="flex items-center justify-between">
                      <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-zinc-950">
                        {selectedProduct.name}
                      </h1>
                      <div className="text-xl font-display font-extrabold text-zinc-950">
                        ${selectedProduct.price.toLocaleString()}
                      </div>
                    </div>
                    <p className="text-xs text-zinc-500 italic">{selectedProduct.tagline}</p>
                    
                    <div className="flex items-center gap-2 pt-1">
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < Math.floor(selectedProduct.rating) ? 'fill-yellow-400' : 'text-zinc-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-mono text-zinc-500">
                        {selectedProduct.rating.toFixed(1)} / 5 ({selectedProduct.reviewsCount} reviews)
                      </span>
                    </div>
                  </div>

                  {/* Sizing Matrix selector */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="uppercase tracking-widest text-zinc-400 font-display text-[10px] font-bold">Select Size (US Men)</span>
                      <a href="#" className="text-zinc-400 hover:text-zinc-950 underline text-[10px] font-display">Size Guide</a>
                    </div>
                    
                    <div className="grid grid-cols-6 gap-2">
                      {selectedProduct.sizes.map((sz) => (
                        <button
                          id={`size-btn-${sz}`}
                          key={sz}
                          onClick={() => setActiveSize(sz)}
                          className={`py-2 text-xs font-mono border focus:outline-none transition-all cursor-pointer ${
                            activeSize === sz
                              ? 'border-zinc-950 bg-zinc-950 text-white font-bold'
                              : 'border-zinc-200 text-zinc-600 hover:border-zinc-400'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Colors Picker */}
                  <div className="space-y-3">
                    <span className="uppercase tracking-widest text-zinc-400 font-display text-[10px] font-bold block">Select Colorway</span>
                    <div className="flex gap-2">
                      {selectedProduct.colors.map((col) => (
                        <button
                          id={`color-btn-${col.name}`}
                          key={col.name}
                          onClick={() => setActiveColor(col)}
                          className={`relative w-8 h-8 rounded-full border transition-all flex items-center justify-center focus:outline-none cursor-pointer ${
                            activeColor.name === col.name ? 'border-zinc-950 ring-2 ring-zinc-950' : 'border-zinc-200'
                          }`}
                          style={{ backgroundColor: col.hex }}
                          title={col.name}
                        >
                          {activeColor.name === col.name && (
                            <div className={`w-1.5 h-1.5 rounded-full ${col.hex === '#FFFFFF' ? 'bg-zinc-950' : 'bg-white'}`} />
                          )}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-zinc-500 font-mono">Selected: {activeColor.name}</p>
                  </div>

                  {/* Quantity Matrix */}
                  <div className="space-y-3">
                    <span className="uppercase tracking-widest text-zinc-400 font-display text-[10px] font-bold block">Quantity</span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-zinc-200 bg-zinc-50">
                        <button
                          id="qty-minus-btn"
                          onClick={() => setActiveQuantity((q) => Math.max(1, q - 1))}
                          className="p-2.5 text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus:outline-none cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center font-mono text-xs text-zinc-900 font-bold">{activeQuantity}</span>
                        <button
                          id="qty-plus-btn"
                          onClick={() => setActiveQuantity((q) => q + 1)}
                          className="p-2.5 text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus:outline-none cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      
                      <button
                        id="details-wishlist-toggle"
                        onClick={() => handleToggleWishlist(selectedProduct)}
                        className={`p-3.5 border focus:outline-none transition-colors cursor-pointer ${
                          isProductWishlisted(selectedProduct.id)
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 text-zinc-400 hover:text-zinc-950'
                        }`}
                        aria-label="Wishlist Toggle"
                      >
                        <Heart className={`w-4 h-4 ${isProductWishlisted(selectedProduct.id) ? 'fill-white text-white' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Purchase CTA buttons */}
                  <div className="pt-2">
                    <button
                      id="details-add-to-cart"
                      onClick={() => handleAddToCart(selectedProduct, activeSize, activeColor, activeQuantity)}
                      className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-4 hover:bg-zinc-800 transition-colors cursor-pointer font-bold flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" /> Add to Shopping Bag
                    </button>

                    {/* Quick validation banners */}
                    <AnimatePresence>
                      {addToCartSuccess && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-3 mt-3 flex items-center justify-between text-xs"
                        >
                          <span className="flex items-center gap-2 font-display">
                            <Check className="w-4 h-4 text-emerald-500" />
                            Added {activeQuantity}x {selectedProduct.name} (US Men {activeSize} - {activeColor.name}) to cart.
                          </span>
                          <button
                            id="view-cart-link"
                            onClick={() => setTab('cart')}
                            className="underline uppercase text-[9px] tracking-widest font-bold font-display"
                          >
                            View Bag
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Bullet Spec Highlights */}
                  <div className="space-y-4 pt-4 border-t border-zinc-100">
                    <div>
                      <h3 className="text-xs uppercase font-display font-bold text-zinc-900">Sneaker Overview</h3>
                      <p className="text-xs text-zinc-600 leading-relaxed font-light mt-1.5">
                        {selectedProduct.description}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xs uppercase font-display font-bold text-zinc-900">Architectural Specifications</h3>
                      <ul className="list-disc pl-4 text-xs text-zinc-600 space-y-1 mt-2 font-light">
                        {selectedProduct.details.map((detail, dIdx) => (
                          <li key={dIdx}>{detail}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Security Seals */}
                    <div className="bg-zinc-50 p-4 border border-zinc-150 grid grid-cols-2 gap-4 text-center font-display text-[10px]">
                      <div className="space-y-1">
                        <Truck className="w-4 h-4 text-zinc-900 mx-auto" />
                        <h4 className="font-bold uppercase tracking-wider text-zinc-900">Complimentary Courier</h4>
                        <p className="text-zinc-500">Dispatch in under 24 hours.</p>
                      </div>
                      <div className="space-y-1">
                        <HelpCircle className="w-4 h-4 text-zinc-900 mx-auto" />
                        <h4 className="font-bold uppercase tracking-wider text-zinc-900">30-Day Collections</h4>
                        <p className="text-zinc-500">Free courier pickup returns.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          )}

          {/* SHOPPING CART VIEW */}
          {currentTab === 'cart' && (
            <motion.div
              key="cart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <h1 className="text-xl sm:text-2xl font-display font-extrabold uppercase tracking-wider text-zinc-950">
                Your Shopping Bag ({cart.reduce((a, c) => a + c.quantity, 0)})
              </h1>

              {cart.length === 0 ? (
                <div className="text-center py-20 bg-zinc-50 border border-zinc-150 p-8 space-y-4 max-w-md mx-auto">
                  <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto" />
                  <h2 className="text-base font-display font-bold uppercase tracking-wider text-zinc-900">Your bag is empty</h2>
                  <p className="text-xs text-zinc-500 font-sans">
                    You haven't added any luxury sneakers to your collection yet. Start exploring our catalog to make a purchase.
                  </p>
                  <button
                    id="empty-cart-shop-btn"
                    onClick={() => setTab('shop')}
                    className="bg-zinc-950 text-white px-6 py-3 text-[11px] uppercase tracking-widest font-display font-bold hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Go To Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left: Cart Items List */}
                  <div className="lg:col-span-8 space-y-4">
                    <div className="border border-zinc-100 bg-white p-4 sm:p-6 divide-y divide-zinc-100">
                      {cart.map((item) => (
                        <div key={item.id} className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 py-6 first:pt-0 last:pb-0">
                          
                          {/* Item Card Details */}
                          <div className="flex gap-4 items-center flex-1">
                            <img
                              src={item.product.images[0]}
                              alt={item.product.name}
                              className="w-16 h-16 sm:w-20 sm:h-20 object-contain bg-zinc-50 border border-zinc-250 p-2"
                              referrerPolicy="no-referrer"
                            />
                            <div className="space-y-1">
                              <h3
                                onClick={() => handleSelectProduct(item.product)}
                                className="font-display font-bold text-sm sm:text-base text-zinc-900 hover:text-zinc-600 transition-colors cursor-pointer"
                              >
                                {item.product.name}
                              </h3>
                              <p className="text-[11px] text-zinc-400 font-light truncate">
                                {item.product.tagline}
                              </p>
                              <div className="flex flex-wrap gap-4 pt-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                                <p>Size: <span className="font-bold text-zinc-800">{item.size}</span></p>
                                <p>Color: <span className="font-bold text-zinc-800">{item.color.name}</span></p>
                              </div>
                            </div>
                          </div>

                          {/* Control and Pricing block */}
                          <div className="flex sm:flex-col justify-between sm:items-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
                            <div className="text-sm font-display font-extrabold text-zinc-950">
                              ${(item.product.price * item.quantity).toLocaleString()}
                              {item.quantity > 1 && (
                                <span className="block text-[10px] font-mono font-normal text-zinc-400">
                                  (${item.product.price} each)
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-4">
                              {/* Quantity selection */}
                              <div className="flex items-center border border-zinc-200 bg-zinc-50 text-xs">
                                <button
                                  id={`cart-qty-minus-${item.id}`}
                                  onClick={() => handleUpdateCartQty(item.id, -1)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-950 focus:outline-none"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-6 text-center font-mono font-bold text-zinc-800">{item.quantity}</span>
                                <button
                                  id={`cart-qty-plus-${item.id}`}
                                  onClick={() => handleUpdateCartQty(item.id, 1)}
                                  className="p-1.5 text-zinc-500 hover:text-zinc-950 focus:outline-none"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <button
                                id={`cart-remove-${item.id}`}
                                onClick={() => handleRemoveCartItem(item.id)}
                                className="text-zinc-400 hover:text-red-500 transition-colors p-1"
                                title="Remove Item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                        </div>
                      ))}
                    </div>

                    {/* Shipping Promo Notification */}
                    {cartSubtotal < 200 ? (
                      <div className="bg-zinc-50 border border-zinc-150 p-4 flex items-center justify-between text-xs text-zinc-600 font-display">
                        <span className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-zinc-800" />
                          Add <strong className="text-zinc-950 font-bold">${(200 - cartSubtotal).toLocaleString()}</strong> more to unlock <strong className="text-zinc-950 font-bold">Complimentary Courier Delivery</strong>
                        </span>
                        <button
                          id="cart-shipping-promo-shop"
                          onClick={() => setTab('shop')}
                          className="underline uppercase text-[10px] tracking-widest font-bold text-zinc-900"
                        >
                          Shop more
                        </button>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-100 p-4 flex items-center gap-2 text-xs text-emerald-800 font-display">
                        <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
                        <span>Congratulations! You qualify for <strong className="text-emerald-950 font-bold">Complimentary Courier Shipping</strong> on this VIP order.</span>
                      </div>
                    )}
                  </div>

                  {/* Right: Order Totals Panel */}
                  <div className="lg:col-span-4">
                    <div className="bg-white border border-zinc-150 p-6 space-y-6">
                      <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
                        <ShoppingBag className="w-4 h-4 text-zinc-900" />
                        <h3 className="text-sm font-display font-bold uppercase tracking-wider text-zinc-900">Order Totals</h3>
                      </div>

                      <div className="space-y-3 text-xs font-display">
                        <div className="flex justify-between text-zinc-500">
                          <span>Items Subtotal</span>
                          <span>${cartSubtotal.toLocaleString()}</span>
                        </div>

                        {discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-600">
                            <span className="flex items-center gap-1">
                              Applied: <strong className="font-bold font-mono">{appliedCoupon?.code}</strong>
                              <button id="remove-coupon-btn" onClick={handleRemoveCoupon} className="text-[10px] underline text-zinc-400 hover:text-zinc-950 ml-1">Remove</button>
                            </span>
                            <span>-${discountAmount.toLocaleString()}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-zinc-500">
                          <span>Courier Shipping</span>
                          <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost}`}</span>
                        </div>

                        <div className="h-px bg-zinc-100 my-4" />

                        <div className="flex justify-between items-baseline">
                          <span className="text-xs uppercase tracking-wider font-semibold text-zinc-900">Estimated Total</span>
                          <span className="text-lg font-extrabold text-zinc-950 font-display">
                            ${cartTotal.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Promo Codes Application Input */}
                      <div className="space-y-2 pt-2">
                        <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display font-bold">Have a Promo Coupon?</label>
                        <div className="flex">
                          <input
                            id="cart-coupon-input"
                            type="text"
                            placeholder="e.g. WALKIN10"
                            value={couponInput}
                            onChange={(e) => { setCouponInput(e.target.value); setCouponError(''); }}
                            className="flex-grow bg-zinc-50 border border-zinc-200 text-xs py-2.5 px-3 focus:outline-none focus:border-zinc-950 rounded-none uppercase font-mono"
                          />
                          <button
                            id="apply-coupon-submit"
                            onClick={handleApplyCoupon}
                            className="bg-zinc-950 text-white text-[10px] uppercase tracking-widest font-display px-4 hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                        {couponError && <p className="text-red-500 text-[10px]">{couponError}</p>}
                        
                        {/* Demo Help */}
                        <p className="text-[9px] text-zinc-400 font-mono mt-1">
                          💡 VIP Codes: <span className="font-bold">WALKIN10</span> (10% off) | <span className="font-bold">PREMIUM20</span> (20% off for spend &gt;$250)
                        </p>
                      </div>

                      {/* Checkout Action button */}
                      <div className="pt-2">
                        <button
                          id="cart-checkout-btn"
                          onClick={() => setTab('checkout')}
                          className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-4 hover:bg-zinc-800 transition-colors cursor-pointer font-bold flex items-center justify-center gap-2 shadow-sm"
                        >
                          Proceed To Checkout <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="border border-zinc-200 p-3 bg-zinc-50/50 text-[10px] text-zinc-400 space-y-1.5 leading-normal">
                        <p className="font-bold text-zinc-700 uppercase tracking-wider font-display">🔒 SECURE CHECKOUT ASSURED</p>
                        <p>We process your orders utilizing industry leading 256-Bit SSL protection layers. Your actual credentials are fully tokenized and never stored on local servers.</p>
                      </div>

                    </div>
                  </div>

                </div>
              )}
            </motion.div>
          )}

          {/* SECURE CHECKOUT STEPS ROUTER */}
          {currentTab === 'checkout' && (
            <motion.div
              key="checkout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <CheckoutFlow
                cart={cart}
                subtotal={cartSubtotal}
                discount={discountAmount}
                shipping={shippingCost}
                total={cartTotal}
                userProfile={userProfile}
                onCompleteOrder={handleCompleteOrder}
                onBackToCart={() => setTab('cart')}
              />
            </motion.div>
          )}

          {/* ORDER CONFIRMATION VIEW */}
          {currentTab === 'order-confirmation' && lastPlacedOrder && (
            <motion.div
              key="order-confirmation"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-2xl mx-auto py-12 text-center space-y-8 font-display"
            >
              {/* Animated confirmation circles */}
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 animate-bounce">
                <Check className="w-8 h-8" />
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-600 font-bold block">Transaction Secured</span>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight uppercase">Thank you for walking with us.</h1>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-md mx-auto">
                  Your premium sneaker order has been registered in the Walkin release database. A courier tracking confirmation is dispatching to your inbox.
                </p>
              </div>

              {/* Order Specific Info Board */}
              <div className="bg-zinc-50 border border-zinc-150 p-6 text-left space-y-4">
                <div className="flex justify-between items-center text-xs font-mono pb-3 border-b border-zinc-200">
                  <span>Tracking Number: <strong className="font-bold text-zinc-900 uppercase">{lastPlacedOrder.id}</strong></span>
                  <span>Date: {lastPlacedOrder.date}</span>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Order Summary</h4>
                  <div className="divide-y divide-zinc-100 text-xs">
                    {lastPlacedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 text-zinc-700">
                        <span>{item.productName} (Size {item.size} - {item.color}) x{item.quantity}</span>
                        <span className="font-mono">${(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                    
                    <div className="pt-2 flex justify-between font-bold text-zinc-900">
                      <span>Total Paid (incl. discount & shipping)</span>
                      <span className="font-mono text-sm">${lastPlacedOrder.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-zinc-600">
                  <div>
                    <h5 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">Shipment Address</h5>
                    <p className="font-bold text-zinc-800">{lastPlacedOrder.shippingAddress.fullName}</p>
                    <p>{lastPlacedOrder.shippingAddress.addressLine1}, {lastPlacedOrder.shippingAddress.city}</p>
                    <p>{lastPlacedOrder.shippingAddress.postalCode}, {lastPlacedOrder.shippingAddress.country}</p>
                  </div>
                  <div>
                    <h5 className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">Delivery Speed</h5>
                    <p className="font-bold text-zinc-800">Premium Air Courier</p>
                    <p>Estimated arrival: 2-3 business days.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  id="confirm-shop-btn"
                  onClick={() => setTab('shop')}
                  className="bg-zinc-950 text-white px-8 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
                <button
                  id="confirm-orders-btn"
                  onClick={() => {
                    setTab('profile');
                  }}
                  className="border border-zinc-300 text-zinc-800 px-8 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-zinc-50 transition-colors cursor-pointer"
                >
                  View Order History
                </button>
              </div>
            </motion.div>
          )}

          {/* WISHLIST VIEW */}
          {currentTab === 'wishlist' && (
            <motion.div
              key="wishlist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <h1 className="text-xl sm:text-2xl font-display font-extrabold uppercase tracking-wider text-zinc-950">
                Your Private Wishlist ({wishlist.length})
              </h1>

              {wishlist.length === 0 ? (
                <div className="text-center py-20 bg-zinc-50 border border-zinc-150 p-8 space-y-4 max-w-md mx-auto">
                  <Heart className="w-12 h-12 text-zinc-300 mx-auto" />
                  <h2 className="text-base font-display font-bold uppercase tracking-wider text-zinc-900">Wishlist is Empty</h2>
                  <p className="text-xs text-zinc-500 font-sans">
                    Favouring designs places them in this private list for easy shopping.
                  </p>
                  <button
                    id="wishlist-shop-btn"
                    onClick={() => setTab('shop')}
                    className="bg-zinc-950 text-white px-6 py-3 text-[11px] uppercase tracking-widest font-display font-bold hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Explore Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {wishlist.map((item) => (
                    <ProductCard
                      key={item.product.id}
                      product={item.product}
                      onSelect={handleSelectProduct}
                      onToggleWishlist={handleToggleWishlist}
                      isWishlisted={true}
                      onQuickAdd={handleAddToCart}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* OUR STORY / ABOUT US */}
          {currentTab === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-16"
            >
              {/* About Header */}
              <div className="text-center max-w-xl mx-auto space-y-3 py-6">
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400">Behind Walkin</span>
                <h1 className="text-3xl sm:text-4xl font-display font-extrabold uppercase tracking-wider text-zinc-900">
                  The slow shoe revolution.
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed font-light">
                  A small design collective based in New York and Paris, united by a simple question: What if footwear was crafted with the structural permanence of modern architecture?
                </p>
              </div>

              {/* Grid block visuals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div className="aspect-square bg-zinc-100 border border-zinc-200/60 overflow-hidden relative">
                  <img
                    src="/src/assets/images/walkin_hero_banner_1783963171241.jpg"
                    alt="Sneaker Design Layout"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-4 left-4 bg-zinc-950 text-white text-[9px] font-mono tracking-widest uppercase px-3 py-1">
                    Prototype Stage Zenith-High
                  </div>
                </div>

                <div className="space-y-6 font-display">
                  <h3 className="text-xl font-bold text-zinc-950 uppercase tracking-wide">
                    Sustainable, Durable, and Honest.
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-light">
                    Every year, over 300 million pairs of fast-fashion synthetic sneakers are discarded, ending up in global landfills where they release toxic plasticizers for decades. Walkin operates on a different rhythm.
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed font-light">
                    Our shoes are engineered to be fully repairable. We combine durable heavy-duty stitch downs with natural cork cores that slowly compress to your gait, providing custom support similar to hand-crafted orthopedics.
                  </p>
                  
                  <div className="pt-2 divide-y divide-zinc-100 text-xs">
                    <div className="py-3 flex justify-between">
                      <span className="font-bold text-zinc-900">Material Integrity</span>
                      <span className="text-zinc-500 font-light">100% certified gold-rated European tanneries.</span>
                    </div>
                    <div className="py-3 flex justify-between">
                      <span className="font-bold text-zinc-900">Global Assembly</span>
                      <span className="text-zinc-500 font-light">Crafted inside certified fair-wage workshops.</span>
                    </div>
                    <div className="py-3 flex justify-between">
                      <span className="font-bold text-zinc-900">The Comfort Guarantee</span>
                      <span className="text-zinc-500 font-light">30-day wear collection pickup policy.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics showcase */}
              <div className="bg-zinc-50 p-8 sm:p-12 border border-zinc-150 grid grid-cols-2 md:grid-cols-4 gap-8 text-center font-display">
                <div className="space-y-1">
                  <p className="text-3xl font-extrabold text-zinc-900">0%</p>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Unethical Tanneries</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-extrabold text-zinc-900">100%</p>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Traceable Materials</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-extrabold text-zinc-900">30k+</p>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Active VIP Members</p>
                </div>
                <div className="space-y-1">
                  <p className="text-3xl font-extrabold text-zinc-900">3</p>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Global Flagship Boutiques</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* CONTACT & BOUTIQUE DIRECTORY */}
          {currentTab === 'contact' && (
            <motion.div
              key="contact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="text-center max-w-xl mx-auto space-y-3 py-6">
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400">Directory & Support</span>
                <h1 className="text-3xl sm:text-4xl font-display font-extrabold uppercase tracking-wider text-zinc-900">
                  Get in touch.
                </h1>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed font-light">
                  Have questions regarding order drops, private sizing, or boutique allocations? Our premium support collective is active 24/7.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
                
                {/* Left Column: Direct Message Form */}
                <div className="md:col-span-7 bg-white border border-zinc-150 p-6 sm:p-8 space-y-6">
                  <h3 className="text-base font-display font-bold uppercase tracking-wider text-zinc-950">
                    Send Direct Message
                  </h3>

                  <form onSubmit={handleContactSubmit} className="space-y-4 font-display">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Your Name</label>
                      <input
                        id="contact-form-name"
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Email Address</label>
                      <input
                        id="contact-form-email"
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">How can we assist you?</label>
                      <textarea
                        id="contact-form-message"
                        rows={5}
                        required
                        placeholder="Inquire regarding sizes, releases, or orders..."
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                      />
                    </div>

                    <button
                      id="contact-form-submit"
                      type="submit"
                      className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-3.5 hover:bg-zinc-800 transition-colors cursor-pointer font-bold"
                    >
                      Dispatch Message
                    </button>
                  </form>

                  <AnimatePresence>
                    {contactSubmitted && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 text-xs font-display flex items-center gap-2"
                      >
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span>Thank you. Your message has been sent. A designer will respond within 4 hours.</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Right Column: Flagship Boutiques Directory */}
                <div className="md:col-span-5 space-y-6">
                  <h3 className="text-base font-display font-bold uppercase tracking-wider text-zinc-950">
                    Flagship Boutiques
                  </h3>

                  <div className="space-y-6">
                    <div className="border border-zinc-100 p-4 space-y-2">
                      <h4 className="text-xs uppercase font-display font-bold text-zinc-950">Walkin New York (SoHo)</h4>
                      <p className="text-[11px] text-zinc-500 flex items-start gap-1.5 leading-normal">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 mt-0.5 flex-shrink-0" />
                        428 Mercer Street, New York, NY 10012
                      </p>
                      <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                        +1 (212) 555-8902
                      </p>
                      <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider pt-1">
                        Mon - Sat: 11AM - 7PM | Sun: 12PM - 6PM
                      </p>
                    </div>

                    <div className="border border-zinc-100 p-4 space-y-2">
                      <h4 className="text-xs uppercase font-display font-bold text-zinc-950">Walkin Tokyo (Shibuya)</h4>
                      <p className="text-[11px] text-zinc-500 flex items-start gap-1.5 leading-normal">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 mt-0.5 flex-shrink-0" />
                        3-18 Jingu-mae, Shibuya-ku, Tokyo 150-0001
                      </p>
                      <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                        +81 (03) 5555-2019
                      </p>
                      <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider pt-1">
                        Everyday: 11AM - 8PM
                      </p>
                    </div>

                    <div className="border border-zinc-100 p-4 space-y-2">
                      <h4 className="text-xs uppercase font-display font-bold text-zinc-950">Walkin Paris (Le Marais)</h4>
                      <p className="text-[11px] text-zinc-500 flex items-start gap-1.5 leading-normal">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 mt-0.5 flex-shrink-0" />
                        74 Rue du Temple, 75003 Paris
                      </p>
                      <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                        +33 (01) 55-55-9081
                      </p>
                      <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider pt-1">
                        Mon - Sat: 10AM - 7:30PM | Closed Sun
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* DYNAMIC USER PROFILE AND HISTORICAL LOGS */}
          {currentTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ProfileScreen
                isLoggedIn={isLoggedIn}
                onLogin={handleUserLogin}
                onLogout={handleUserLogout}
                userProfile={userProfile}
                onUpdateProfile={handleUpdateProfile}
                orders={orders}
              />
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Universal Footer */}
      <Footer setTab={setTab} />

    </div>
  );
}
