export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  category: 'streetwear' | 'performance' | 'classic' | 'minimalist';
  images: string[];
  sizes: number[];
  colors: { name: string; hex: string }[];
  rating: number;
  reviewsCount: number;
  isTrending: boolean;
  isNew: boolean;
  details: string[];
}

export interface CartItem {
  id: string; // unique item id (productId + size + color)
  product: Product;
  size: number;
  color: { name: string; hex: string };
  quantity: number;
}

export interface WishlistItem {
  product: Product;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
}

export interface Order {
  id: string;
  date: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    size: number;
    color: string;
    image: string;
  }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Returned';
  shippingAddress: {
    fullName: string;
    addressLine1: string;
    city: string;
    postalCode: string;
    country: string;
    phone: string;
  };
  paymentMethod: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  city: string;
  postalCode: string;
  country: string;
}
