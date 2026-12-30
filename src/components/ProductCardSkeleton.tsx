import React from 'react';

// Placeholder cards shown while the catalogue is loading
export const ProductCardSkeleton: React.FC<{ count: number }> = ({ count }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} aria-hidden="true" className="card rounded-2xl overflow-hidden">
        <div className="skeleton aspect-square m-1.5 sm:m-2 rounded-xl" />
        <div className="p-4 space-y-3">
          <div className="skeleton h-3 w-1/3 rounded-full" />
          <div className="skeleton h-4 w-5/6 rounded-full" />
          <div className="skeleton h-6 w-1/2 rounded-full" />
          <div className="skeleton h-11 rounded-xl" />
        </div>
      </div>
    ))}
  </>
);
