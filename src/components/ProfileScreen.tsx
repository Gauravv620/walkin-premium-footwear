import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Package, ShieldCheck, LogOut, Key, Smile, ArrowRight } from 'lucide-react';
import { UserProfile, Order } from '../types';
import { motion } from 'motion/react';

interface ProfileScreenProps {
  isLoggedIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  orders: Order[];
}

export default function ProfileScreen({
  isLoggedIn,
  onLogin,
  onLogout,
  userProfile,
  onUpdateProfile,
  orders,
}: ProfileScreenProps) {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [activeTab, setActiveTab] = useState<'orders' | 'settings'>('orders');

  // Input states for Login/Signup
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');

  // Editable profile state
  const [editedProfile, setEditedProfile] = useState({ ...userProfile });
  const [isSaved, setIsSaved] = useState(false);

  // Authentication Submission Handler
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(editedProfile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // If NOT Logged In - Render Premium Black/White Auth Cards
  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto py-12">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-zinc-150 p-8 shadow-sm"
        >
          {/* Logo Heading */}
          <div className="text-center pb-6 border-b border-zinc-100">
            <h2 className="text-xl font-bold font-display tracking-[0.25em] text-zinc-900 uppercase">
              WALKIN VIP
            </h2>
            <p className="text-[11px] text-zinc-400 font-mono mt-1 uppercase tracking-widest">
              Unlock private sneaker releases
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="flex border-b border-zinc-200 mb-6">
            <button
              id="auth-mode-login-tab"
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-3 text-xs uppercase tracking-widest font-display font-medium border-b-2 transition-all cursor-pointer ${
                authMode === 'login' ? 'border-zinc-950 text-zinc-950 font-bold' : 'border-transparent text-zinc-400'
              }`}
            >
              Log In
            </button>
            <button
              id="auth-mode-signup-tab"
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-3 text-xs uppercase tracking-widest font-display font-medium border-b-2 transition-all cursor-pointer ${
                authMode === 'signup' ? 'border-zinc-950 text-zinc-950 font-bold' : 'border-transparent text-zinc-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4 font-display">
            {authMode === 'signup' && (
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    id="auth-signup-name"
                    type="text"
                    required
                    placeholder="Adrian Sterling"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 pl-10 pr-3 focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  id="auth-login-email"
                  type="email"
                  required
                  placeholder="name@luxury.com"
                  value={emailInput || 'adrian.sterling@luxury.com'}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 pl-10 pr-3 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-baseline">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Password</label>
                {authMode === 'login' && (
                  <a href="#" className="text-[10px] text-zinc-400 hover:text-zinc-950 transition-colors">Forgot?</a>
                )}
              </div>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  id="auth-login-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordInput || 'password123'}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 pl-10 pr-3 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-3.5 hover:bg-zinc-800 transition-colors cursor-pointer mt-6 font-bold"
            >
              {authMode === 'login' ? 'Access VIP Vault' : 'Create VIP Account'}
            </button>
          </form>

          {/* Quick Demo Assist */}
          <div className="mt-6 pt-4 border-t border-zinc-100 bg-zinc-50 p-3.5 text-center">
            <p className="text-[10px] text-zinc-500 font-mono">
              💡 VIP Demo Account loaded. Simply click standard submit to log in instantly.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // If Logged In - Render Full Profile Dashboard
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-6">
      
      {/* Sidebar - User Metadata */}
      <div className="md:col-span-1 space-y-4">
        <div className="bg-white border border-zinc-100 p-6 text-center space-y-4">
          <div className="w-16 h-16 bg-zinc-900 text-white rounded-full flex items-center justify-center font-display font-bold text-xl mx-auto shadow-inner uppercase">
            {userProfile.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-zinc-900">{userProfile.name}</h3>
            <p className="text-[10px] font-mono text-zinc-400 lowercase">{userProfile.email}</p>
          </div>
          
          <div className="pt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-950 text-white font-display text-[9px] uppercase tracking-widest font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              VIP PLATINUM MEMBER
            </span>
          </div>

          <div className="h-px bg-zinc-100" />

          {/* Tab Selection */}
          <div className="flex flex-col space-y-1.5 text-left font-display">
            <button
              id="profile-tab-orders"
              onClick={() => setActiveTab('orders')}
              className={`w-full text-xs uppercase tracking-widest py-2.5 px-3 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'orders' ? 'bg-zinc-50 text-zinc-950 font-bold border-l-2 border-zinc-950' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              <Package className="w-4 h-4" />
              Orders History ({orders.length})
            </button>
            <button
              id="profile-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`w-full text-xs uppercase tracking-widest py-2.5 px-3 flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === 'settings' ? 'bg-zinc-50 text-zinc-950 font-bold border-l-2 border-zinc-950' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              <User className="w-4 h-4" />
              Delivery Details
            </button>
          </div>

          <div className="h-px bg-zinc-100 pt-2" />

          <button
            id="profile-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs text-red-500 uppercase tracking-widest font-display hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Panel */}
      <div className="md:col-span-3">
        {activeTab === 'orders' ? (
          <div className="bg-white border border-zinc-100 p-6 space-y-6">
            <h2 className="text-base font-display font-bold uppercase tracking-wider text-zinc-900">
              Orders History
            </h2>
            
            {orders.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <Package className="w-12 h-12 text-zinc-300 mx-auto" />
                <p className="text-sm text-zinc-500">You haven't placed any orders yet.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="border border-zinc-150 rounded-none overflow-hidden bg-white">
                    {/* Order Header */}
                    <div className="bg-zinc-50 px-4 py-3 border-b border-zinc-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-display">
                      <div className="flex flex-wrap gap-4 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                        <div>
                          <p className="font-sans text-[9px] text-zinc-400">Order Placed</p>
                          <p className="font-bold text-zinc-800">{order.date}</p>
                        </div>
                        <div>
                          <p className="font-sans text-[9px] text-zinc-400">Order ID</p>
                          <p className="font-bold text-zinc-800">{order.id}</p>
                        </div>
                        <div>
                          <p className="font-sans text-[9px] text-zinc-400">Total Charged</p>
                          <p className="font-bold text-zinc-800 font-sans">${order.total.toLocaleString()}</p>
                        </div>
                      </div>
                      <span className={`inline-flex px-2.5 py-0.5 font-sans font-semibold text-[10px] rounded-full ${
                        order.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Order Items */}
                    <div className="p-4 divide-y divide-zinc-100">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex gap-4 items-center py-2 text-xs">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-12 h-12 object-contain bg-zinc-50 border border-zinc-100"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-zinc-900 truncate">{item.productName}</p>
                            <p className="text-[10px] text-zinc-400 font-mono">
                              Size: {item.size} | Color: {item.color} | Qty: {item.quantity}
                            </p>
                          </div>
                          <div className="font-extrabold text-zinc-900 font-display">
                            ${(item.price * item.quantity).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Dispatch Target */}
                    <div className="px-4 py-3 bg-zinc-50/50 border-t border-zinc-100 flex justify-between items-center text-[11px] text-zinc-500 font-sans">
                      <p>Sent to: <span className="font-semibold text-zinc-700">{order.shippingAddress.fullName}, {order.shippingAddress.city}</span></p>
                      <p className="font-mono text-[10px]">Method: {order.paymentMethod}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-zinc-100 p-6">
            <h2 className="text-base font-display font-bold uppercase tracking-wider text-zinc-900 mb-6">
              Default Delivery Address
            </h2>

            <form onSubmit={handleSaveProfile} className="space-y-4 font-display">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Contact Name</label>
                  <input
                    id="profile-edit-name"
                    type="text"
                    required
                    value={editedProfile.name}
                    onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Mobile Phone</label>
                  <input
                    id="profile-edit-phone"
                    type="text"
                    required
                    value={editedProfile.phone}
                    onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Street Address</label>
                  <input
                    id="profile-edit-address"
                    type="text"
                    required
                    value={editedProfile.addressLine1}
                    onChange={(e) => setEditedProfile({ ...editedProfile, addressLine1: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">City</label>
                  <input
                    id="profile-edit-city"
                    type="text"
                    required
                    value={editedProfile.city}
                    onChange={(e) => setEditedProfile({ ...editedProfile, city: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Postal / ZIP Code</label>
                  <input
                    id="profile-edit-postal"
                    type="text"
                    required
                    value={editedProfile.postalCode}
                    onChange={(e) => setEditedProfile({ ...editedProfile, postalCode: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-medium">Country</label>
                  <input
                    id="profile-edit-country"
                    type="text"
                    required
                    value={editedProfile.country}
                    onChange={(e) => setEditedProfile({ ...editedProfile, country: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  id="profile-save-btn"
                  type="submit"
                  className="bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-3 px-8 hover:bg-zinc-800 transition-colors cursor-pointer font-bold"
                >
                  Save Address
                </button>
                {isSaved && (
                  <p className="text-emerald-600 text-xs font-bold flex items-center gap-1">
                    ✓ Profile Address Saved Successfully
                  </p>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

    </div>
  );
}
