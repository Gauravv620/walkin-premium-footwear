import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image Display Box */}
      <div className="relative aspect-square w-full bg-zinc-50 border border-zinc-100 flex items-center justify-center p-6 md:p-12 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={activeIndex}
            src={images[activeIndex]}
            alt={`${productName} view ${activeIndex + 1}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="max-h-full max-w-full object-contain select-none"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
      </div>

      {/* Thumbnails Navigator */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-1">
          {images.map((image, index) => (
            <button
              id={`thumbnail-selector-${index}`}
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`relative aspect-square w-20 flex-shrink-0 bg-zinc-50 border p-2 flex items-center justify-center focus:outline-none transition-all cursor-pointer ${
                activeIndex === index
                  ? 'border-zinc-950 ring-1 ring-zinc-950 scale-102'
                  : 'border-zinc-200 hover:border-zinc-400'
              }`}
            >
              <img
                src={image}
                alt={`${productName} thumbnail ${index + 1}`}
                className="max-h-full max-w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
