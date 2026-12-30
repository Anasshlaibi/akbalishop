import React from 'react';
import { Product } from '../../types';
import { AlertCircle, CheckCircle, Package } from 'lucide-react';

interface AdminInventoryProps {
  products: Product[];
}

export const AdminInventory: React.FC<AdminInventoryProps> = ({ products }) => {
  const lowStockThreshold = 3;
  const inStockCount = products.filter(p => p.inStock).length;
  const outOfStockCount = products.filter(p => !p.inStock).length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-mist border border-black/10 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-brand-soft text-black">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xs text-black/70 font-bold uppercase">Total Références</p>
            <p className="text-lg font-extrabold text-black">{products.length}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-brand-soft border border-brand flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-brand-soft text-black">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xs text-black font-bold uppercase">En Stock</p>
            <p className="text-lg font-extrabold text-black">{inStockCount}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-rose-100 text-rose-600">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xs text-rose-600 font-bold uppercase">Rupture / Alerte</p>
            <p className="text-lg font-extrabold text-rose-900">{outOfStockCount}</p>
          </div>
        </div>
      </div>

      {/* Stock Table */}
      <div className="overflow-x-auto border border-black/10 rounded-2xl bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-mist border-b border-black/10 text-black/70 font-bold uppercase tracking-wider text-2xs">
            <tr>
              <th className="p-3.5">Produit</th>
              <th className="p-3.5">Marque</th>
              <th className="p-3.5">Quantité Stock</th>
              <th className="p-3.5">Statut Inventaire</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.07]">
            {products.map(product => {
              const stock = product.stockCount ?? (product.inStock ? 1 : 0);
              const isLow = stock <= lowStockThreshold && stock > 0;
              return (
                <tr key={product.id} className="hover:bg-brand-soft transition-colors">
                  <td className="p-3.5 font-bold text-black">{product.name}</td>
                  <td className="p-3.5 font-semibold text-black/70">{product.brand}</td>
                  <td className="p-3.5 font-mono font-bold text-black">{stock} unité(s)</td>
                  <td className="p-3.5">
                    {stock === 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-bold bg-rose-50 text-rose-600 border border-rose-200">Rupture de Stock</span>
                    ) : isLow ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-bold bg-brand-soft text-black border border-brand">Stock Faible ({stock})</span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-bold bg-brand-soft text-black border border-brand">Disponible</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
