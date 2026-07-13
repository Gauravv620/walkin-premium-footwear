import React from 'react';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';

interface ProductCardProps {
  key?: any;
  product: Product;
  onSelect: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onQuickAdd: (product: Product, size: number, color: { name: string; hex: string }, quantity?: number) => void;
}

export default function ProductCard({
  product,
  onSelect,
  onToggleWishlist,
  isWishlisted,
  onQuickAdd,
}: ProductCardProps) {
  
  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product);
  };

  const handleQuickAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Quick add default: first available size and first available color
    onQuickAdd(product, product.sizes[0] || 9, product.colors[0]);
  };

  return (
    <motion.div
      id={`product-card-${product.id}`}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onClick={() => onSelect(product)}
      className="group relative bg-white border border-zinc-100 p-4 flex flex-col justify-between cursor-pointer transition-all duration-300 premium-glow-hover"
    >
      {/* Upper Badges & Wishlist Trigger */}
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-1.5">
        {product.isNew && (
          <span className="bg-zinc-950 text-white text-[9px] uppercase tracking-[0.2em] font-display font-semibold px-2 py-0.5">
            NEW
          </span>
        )}
        {product.isTrending && (
          <span className="bg-zinc-100 text-zinc-900 border border-zinc-300 text-[9px] uppercase tracking-[0.2em] font-display font-semibold px-2 py-0.5">
            TRENDING
          </span>
        )}
      </div>

      <button
        id={`wishlist-toggle-${product.id}`}
        onClick={handleWishlistClick}
        className="absolute top-6 right-6 z-10 p-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-zinc-200 text-zinc-500 hover:text-red-500 hover:border-red-200 hover:bg-white transition-all duration-300 focus:outline-none"
        aria-label="Add to Wishlist"
      >
        <Heart
          className={`w-4 h-4 transition-transform active:scale-125 ${
            isWishlisted ? 'fill-red-500 text-red-500 scale-110' : ''
          }`}
        />
      </button>

      {/* Sneaker Image Container with Hover Slide */}
      <div className="relative aspect-square w-full bg-zinc-50 overflow-hidden flex items-center justify-center p-6 mb-4">
        <img
          src={product.images[0]}
          alt={product.name}
          className="max-h-full max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-[-4deg]"
          referrerPolicy="no-referrer"
        />
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt={`${product.name} alternate`}
            className="absolute inset-0 w-full h-full object-contain p-6 bg-zinc-50/90 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            referrerPolicy="no-referrer"
          />
        )}

        {/* Quick View Overlap Panel */}
        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex justify-center gap-2">
          <button
            id={`quick-add-btn-${product.id}`}
            onClick={handleQuickAddClick}
            className="flex-1 bg-zinc-950 text-white text-[11px] uppercase tracking-widest font-display py-2.5 px-3 flex items-center justify-center gap-1.5 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Add
          </button>
          <button
            id={`view-details-btn-${product.id}`}
            onClick={() => onSelect(product)}
            className="bg-white border border-zinc-200 text-zinc-800 p-2.5 hover:bg-zinc-50 transition-colors"
            aria-label="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metadata Panel */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-[10px] text-zinc-600">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="font-mono">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        <h3 className="font-display font-bold text-sm tracking-tight text-zinc-900 group-hover:text-zinc-700 transition-colors truncate">
          {product.name}
        </h3>
        
        <p className="text-[11px] text-zinc-400 font-light truncate">
          {product.tagline}
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-50">
          <span className="text-sm font-display font-extrabold text-zinc-900">
            ${product.price.toLocaleString()}
          </span>
          <span className="text-[10px] text-zinc-400 font-mono">
            {product.sizes.length} sizes
          </span>
        </div>
      </div>
    </motion.div>
  );
}
