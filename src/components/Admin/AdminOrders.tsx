import React from 'react';
import { Order, OrderStatus } from '../../types';
import { ShoppingBag, Clock, CheckCircle2, Truck, PackageCheck, XCircle } from 'lucide-react';

interface AdminOrdersProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({ orders, onUpdateStatus }) => {
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-bold bg-brand-soft text-black border border-brand"><Clock className="w-3 h-3" />En attente</span>;
      case 'confirmed':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-bold bg-brand-soft text-black border border-brand"><CheckCircle2 className="w-3 h-3" />Confirmée</span>;
      case 'shipped':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-bold bg-brand-soft text-black border border-brand"><Truck className="w-3 h-3" />Expédiée</span>;
      case 'delivered':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-bold bg-brand-soft text-black border border-brand"><PackageCheck className="w-3 h-3" />Livrée</span>;
      case 'cancelled':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-bold bg-rose-50 text-rose-700 border border-rose-200"><XCircle className="w-3 h-3" />Annulée</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto border border-black/10 rounded-2xl bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-mist border-b border-black/10 text-black/70 font-bold uppercase tracking-wider text-2xs">
            <tr>
              <th className="p-3.5">N° Commande</th>
              <th className="p-3.5">Client & Contact</th>
              <th className="p-3.5">Ville / Adresse</th>
              <th className="p-3.5">Total & Articles</th>
              <th className="p-3.5">Statut</th>
              <th className="p-3.5 text-right">Changer Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.07]">
            {orders.map(order => (
              <tr key={order.id} className="hover:bg-brand-soft transition-colors">
                <td className="p-3.5">
                  <span className="font-extrabold text-black font-mono">{order.orderNumber || order.id}</span>
                  <span className="block text-2xs text-black/60">
                    {new Date(order.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </td>
                <td className="p-3.5">
                  <span className="font-bold text-black">{order.customerName}</span>
                  <span className="block text-2xs text-black/70 font-mono">{order.customerPhone}</span>
                </td>
                <td className="p-3.5">
                  <span className="font-semibold text-black">{order.city}</span>
                  <span className="block text-2xs text-black/60 truncate max-w-xs">{order.address}</span>
                </td>
                <td className="p-3.5">
                  <span className="font-extrabold text-black">{order.totalAmount.toLocaleString('fr-FR')} DH</span>
                  <span className="block text-2xs text-black/70">{order.items.length} article(s)</span>
                </td>
                <td className="p-3.5">
                  {getStatusBadge(order.status)}
                </td>
                <td className="p-3.5 text-right">
                  <select
                    value={order.status}
                    onChange={e => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                    className="px-2.5 py-1.5 rounded-xl border border-black/10 bg-mist text-black text-xs font-semibold focus:border-black focus:outline-none"
                  >
                    <option value="pending">En attente</option>
                    <option value="confirmed">Confirmée</option>
                    <option value="shipped">Expédiée</option>
                    <option value="delivered">Livrée</option>
                    <option value="cancelled">Annulée</option>
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-black/60">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>Aucune commande enregistrée</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
