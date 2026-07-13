import React, { useState } from 'react';
import { CreditCard, CheckCircle2, ShieldCheck, Truck, ShoppingBag, ArrowLeft } from 'lucide-react';
import { CartItem, UserProfile, Order } from '../types';
import { motion } from 'motion/react';

interface CheckoutFlowProps {
  cart: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  userProfile: UserProfile;
  onCompleteOrder: (shippingAddress: Order['shippingAddress'], paymentMethod: string) => void;
  onBackToCart: () => void;
}

export default function CheckoutFlow({
  cart,
  subtotal,
  discount,
  shipping,
  total,
  userProfile,
  onCompleteOrder,
  onBackToCart,
}: CheckoutFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  
  // Shipping Form State
  const [shippingAddress, setShippingAddress] = useState({
    fullName: userProfile.name || '',
    addressLine1: userProfile.addressLine1 || '',
    city: userProfile.city || '',
    postalCode: userProfile.postalCode || '',
    country: userProfile.country || '',
    phone: userProfile.phone || '',
  });

  // Payment Form State
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple' | 'paypal'>('card');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '4242 4242 4242 4242',
    cardName: userProfile.name.toUpperCase(),
    expiry: '12/29',
    cvv: '123',
  });

  // Field errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateShipping = () => {
    const errs: Record<string, string> = {};
    if (!shippingAddress.fullName.trim()) errs.fullName = 'Full name is required';
    if (!shippingAddress.addressLine1.trim()) errs.addressLine1 = 'Address line is required';
    if (!shippingAddress.city.trim()) errs.city = 'City is required';
    if (!shippingAddress.postalCode.trim()) errs.postalCode = 'Postal code is required';
    if (!shippingAddress.country.trim()) errs.country = 'Country is required';
    if (!shippingAddress.phone.trim()) errs.phone = 'Phone number is required';
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = () => {
    if (paymentMethod !== 'card') return true;
    const errs: Record<string, string> = {};
    if (!cardDetails.cardNumber.trim() || cardDetails.cardNumber.length < 12) {
      errs.cardNumber = 'Valid card number is required';
    }
    if (!cardDetails.cardName.trim()) errs.cardName = 'Name on card is required';
    if (!cardDetails.expiry.trim()) errs.expiry = 'Expiry required';
    if (!cardDetails.cvv.trim() || cardDetails.cvv.length < 3) {
      errs.cvv = 'CVV required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateShipping()) setStep(2);
    } else if (step === 2) {
      if (validatePayment()) setStep(3);
    }
  };

  const handlePrevStep = () => {
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  };

  const handlePlaceOrder = () => {
    let methodText = 'Credit Card ending in ' + cardDetails.cardNumber.slice(-4);
    if (paymentMethod === 'apple') methodText = 'Apple Pay';
    if (paymentMethod === 'paypal') methodText = 'PayPal Secure';
    
    onCompleteOrder(shippingAddress, methodText);
  };

  const steps = [
    { label: 'Shipping', index: 1 },
    { label: 'Payment', index: 2 },
    { label: 'Review', index: 3 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-6">
      
      {/* Primary Checkout Columns */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Step Indicator Header */}
        <div className="bg-white border border-zinc-100 p-6 flex justify-between items-center">
          <button
            id="checkout-back-btn"
            onClick={step === 1 ? onBackToCart : handlePrevStep}
            className="text-xs uppercase tracking-widest font-display font-bold text-zinc-500 hover:text-zinc-950 flex items-center gap-1.5 focus:outline-none"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {step === 1 ? 'Back to Cart' : 'Previous'}
          </button>

          <div className="flex items-center gap-4 sm:gap-6">
            {steps.map((s) => (
              <div key={s.index} className="flex items-center">
                <div
                  className={`w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center transition-all ${
                    step === s.index
                      ? 'bg-zinc-950 text-white ring-4 ring-zinc-200'
                      : step > s.index
                      ? 'bg-emerald-500 text-white'
                      : 'bg-zinc-100 text-zinc-400'
                  }`}
                >
                  {step > s.index ? <CheckCircle2 className="w-4 h-4" /> : s.index}
                </div>
                <span
                  className={`hidden sm:inline text-[11px] uppercase tracking-widest font-display ml-2 ${
                    step === s.index ? 'text-zinc-950 font-bold' : 'text-zinc-400'
                  }`}
                >
                  {s.label}
                </span>
                {s.index < 3 && <div className="w-4 sm:w-8 h-px bg-zinc-200 mx-2 sm:mx-3" />}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Shipping Address Form */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-zinc-100 p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
              <Truck className="w-5 h-5 text-zinc-900" />
              <h2 className="text-lg font-display font-bold uppercase tracking-wider text-zinc-900">
                Shipping Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                  Full Name
                </label>
                <input
                  id="checkout-shipping-fullname"
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                />
                {errors.fullName && <p className="text-red-500 text-[10px]">{errors.fullName}</p>}
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                  Street Address
                </label>
                <input
                  id="checkout-shipping-address"
                  type="text"
                  placeholder="Apartment, suite, unit, building, floor..."
                  value={shippingAddress.addressLine1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine1: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                />
                {errors.addressLine1 && <p className="text-red-500 text-[10px]">{errors.addressLine1}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                  City
                </label>
                <input
                  id="checkout-shipping-city"
                  type="text"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                />
                {errors.city && <p className="text-red-500 text-[10px]">{errors.city}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                  Postal / ZIP Code
                </label>
                <input
                  id="checkout-shipping-zip"
                  type="text"
                  value={shippingAddress.postalCode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                />
                {errors.postalCode && <p className="text-red-500 text-[10px]">{errors.postalCode}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                  Country
                </label>
                <input
                  id="checkout-shipping-country"
                  type="text"
                  value={shippingAddress.country}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                />
                {errors.country && <p className="text-red-500 text-[10px]">{errors.country}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                  Phone Number
                </label>
                <input
                  id="checkout-shipping-phone"
                  type="text"
                  placeholder="+1 (555) 000-0000"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                />
                {errors.phone && <p className="text-red-500 text-[10px]">{errors.phone}</p>}
              </div>
            </div>

            <button
              id="checkout-shipping-submit"
              onClick={handleNextStep}
              className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-4 hover:bg-zinc-800 transition-colors cursor-pointer font-bold"
            >
              Continue to Payment
            </button>
          </motion.div>
        )}

        {/* Step 2: Payment Selector & Inputs */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-zinc-100 p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
              <CreditCard className="w-5 h-5 text-zinc-900" />
              <h2 className="text-lg font-display font-bold uppercase tracking-wider text-zinc-900">
                Payment Method
              </h2>
            </div>

            {/* Selector Options */}
            <div className="grid grid-cols-3 gap-3">
              <button
                id="payment-method-card"
                onClick={() => setPaymentMethod('card')}
                className={`py-3.5 border flex flex-col items-center justify-center gap-1.5 focus:outline-none transition-all cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-zinc-950 bg-zinc-50/50 text-zinc-950 font-bold'
                    : 'border-zinc-200 text-zinc-400 hover:border-zinc-400'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="text-[10px] uppercase tracking-widest font-display">Card</span>
              </button>

              <button
                id="payment-method-apple"
                onClick={() => setPaymentMethod('apple')}
                className={`py-3.5 border flex flex-col items-center justify-center gap-1.5 focus:outline-none transition-all cursor-pointer ${
                  paymentMethod === 'apple'
                    ? 'border-zinc-950 bg-zinc-50/50 text-zinc-950 font-bold'
                    : 'border-zinc-200 text-zinc-400 hover:border-zinc-400'
                }`}
              >
                <span className="text-sm font-extrabold tracking-tight font-display"> Pay</span>
                <span className="text-[10px] uppercase tracking-widest font-display">Instant</span>
              </button>

              <button
                id="payment-method-paypal"
                onClick={() => setPaymentMethod('paypal')}
                className={`py-3.5 border flex flex-col items-center justify-center gap-1.5 focus:outline-none transition-all cursor-pointer ${
                  paymentMethod === 'paypal'
                    ? 'border-zinc-950 bg-zinc-50/50 text-zinc-950 font-bold'
                    : 'border-zinc-200 text-zinc-400 hover:border-zinc-400'
                }`}
              >
                <span className="text-xs font-serif font-extrabold text-blue-900">PayPal</span>
                <span className="text-[10px] uppercase tracking-widest font-display">Wallet</span>
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="space-y-4 pt-2">
                {/* Visual Minimal Card Mock */}
                <div className="w-full max-w-sm mx-auto bg-zinc-900 text-white p-6 aspect-[1.586/1] flex flex-col justify-between shadow-lg relative overflow-hidden font-mono text-sm">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-7 bg-amber-400/80 rounded-md" />
                    <span className="text-[11px] uppercase tracking-widest font-display font-extrabold text-zinc-400">WALKIN VIP</span>
                  </div>
                  <div className="text-base sm:text-lg tracking-widest py-2">
                    {cardDetails.cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between items-end text-[11px]">
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-wider mb-0.5">Cardholder</p>
                      <p className="uppercase tracking-widest">{cardDetails.cardName || 'YOUR NAME'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-zinc-500 uppercase tracking-wider mb-0.5">Expires</p>
                      <p>{cardDetails.expiry || 'MM/YY'}</p>
                    </div>
                  </div>
                </div>

                {/* Card Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                      Card Number
                    </label>
                    <input
                      id="checkout-payment-cardnumber"
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      value={cardDetails.cardNumber}
                      onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                    />
                    {errors.cardNumber && <p className="text-red-500 text-[10px]">{errors.cardNumber}</p>}
                  </div>

                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                      Name on Card
                    </label>
                    <input
                      id="checkout-payment-cardname"
                      type="text"
                      value={cardDetails.cardName}
                      onChange={(e) => setCardDetails({ ...cardDetails, cardName: e.target.value.toUpperCase() })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                    />
                    {errors.cardName && <p className="text-red-500 text-[10px]">{errors.cardName}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                      Expiry Date
                    </label>
                    <input
                      id="checkout-payment-expiry"
                      type="text"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                    />
                    {errors.expiry && <p className="text-red-500 text-[10px]">{errors.expiry}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-zinc-500 font-display">
                      CVV / Code
                    </label>
                    <input
                      id="checkout-payment-cvv"
                      type="password"
                      placeholder="•••"
                      maxLength={4}
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-zinc-950 text-xs py-3 px-3 focus:outline-none transition-colors"
                    />
                    {errors.cvv && <p className="text-red-500 text-[10px]">{errors.cvv}</p>}
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'apple' && (
              <div className="bg-zinc-50 p-6 text-center space-y-3">
                <p className="text-xs text-zinc-600">
                  Authenticate your purchase using FaceID or TouchID on your Apple device.
                </p>
                <div className="w-full max-w-xs mx-auto py-3 bg-black text-white rounded-none flex items-center justify-center gap-2 text-sm font-bold font-display cursor-pointer select-none">
                   Pay with TouchID
                </div>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="bg-zinc-50 p-6 text-center space-y-3">
                <p className="text-xs text-zinc-600">
                  You will be redirected to the secure PayPal interface to complete authentication.
                </p>
                <div className="w-full max-w-xs mx-auto py-3 bg-amber-400 hover:bg-amber-500 text-blue-950 rounded-none flex items-center justify-center gap-2 text-sm font-bold font-sans cursor-pointer select-none">
                  Pay with PayPal
                </div>
              </div>
            )}

            <button
              id="checkout-payment-submit"
              onClick={handleNextStep}
              className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-4 hover:bg-zinc-800 transition-colors cursor-pointer font-bold"
            >
              Review Order
            </button>
          </motion.div>
        )}

        {/* Step 3: Order Review */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-zinc-100 p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h2 className="text-lg font-display font-bold uppercase tracking-wider text-zinc-900">
                Final Order Review
              </h2>
            </div>

            {/* Details Split */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 bg-zinc-50">
              <div className="space-y-1">
                <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-display">Shipping To</h3>
                <p className="text-xs font-bold text-zinc-900">{shippingAddress.fullName}</p>
                <p className="text-xs text-zinc-600">
                  {shippingAddress.addressLine1}, {shippingAddress.city}, {shippingAddress.postalCode}, {shippingAddress.country}
                </p>
                <p className="text-[11px] text-zinc-500">{shippingAddress.phone}</p>
              </div>

              <div className="space-y-1">
                <h3 className="text-[10px] uppercase tracking-widest text-zinc-400 font-display">Payment Information</h3>
                <p className="text-xs font-bold text-zinc-900">
                  {paymentMethod === 'card' ? 'Credit / Debit Card' : paymentMethod === 'apple' ? 'Apple Pay' : 'PayPal'}
                </p>
                <p className="text-xs text-zinc-600 font-mono">
                  {paymentMethod === 'card' ? `Ending in ${cardDetails.cardNumber.slice(-4)}` : 'Fully Secure Token'}
                </p>
                <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-display">
                  🔒 SSL 256-Bit Encrypted Secure Connection
                </p>
              </div>
            </div>

            {/* List Items */}
            <div className="space-y-4">
              <h3 className="text-xs font-display font-bold uppercase tracking-widest text-zinc-950">Items to Ship</h3>
              <div className="divide-y divide-zinc-100">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-3">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-12 h-12 object-contain bg-zinc-50 border border-zinc-200 p-1"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-zinc-900 truncate">{item.product.name}</p>
                      <p className="text-[10px] text-zinc-400">
                        Size: {item.size} | Color: {item.color.name} | Qty: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right text-xs font-bold text-zinc-950">
                      ${(item.product.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              id="checkout-place-order-btn"
              onClick={handlePlaceOrder}
              className="w-full bg-zinc-950 text-white font-display text-xs uppercase tracking-widest py-4 hover:bg-zinc-800 transition-all cursor-pointer font-bold shadow-md active:scale-98 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Place Secure Order (${total.toLocaleString()})
            </button>
          </motion.div>
        )}
      </div>

      {/* Checkout Sidebar Summary (Order Totals) */}
      <div className="lg:col-span-4">
        <div className="bg-white border border-zinc-100 p-6 space-y-6 sticky top-28">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
            <ShoppingBag className="w-4 h-4 text-zinc-900" />
            <h3 className="text-sm font-display font-bold uppercase tracking-wider text-zinc-900">
              Summary
            </h3>
          </div>

          <div className="space-y-3 font-display">
            <div className="flex justify-between text-xs text-zinc-500">
              <span>Items Total ({cart.reduce((a, c) => a + c.quantity, 0)})</span>
              <span>${subtotal.toLocaleString()}</span>
            </div>
            
            {discount > 0 && (
              <div className="flex justify-between text-xs text-emerald-600">
                <span>Code Discount</span>
                <span>-${discount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-xs text-zinc-500">
              <span>Standard Shipping</span>
              <span>{shipping === 0 ? 'FREE' : `$${shipping}`}</span>
            </div>

            <div className="h-px bg-zinc-100 my-4" />

            <div className="flex justify-between items-baseline">
              <span className="text-xs uppercase tracking-wider font-semibold text-zinc-900">Total Payable</span>
              <span className="text-lg font-extrabold text-zinc-950 font-display">
                ${total.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="border border-zinc-200 p-3 flex items-center gap-2.5 bg-zinc-50">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div className="text-[10px] text-zinc-500 leading-normal">
              <p className="font-bold text-zinc-800">Walkin Safe Shopping Guarantee</p>
              <p>Free return collections within 30 days of delivery.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
