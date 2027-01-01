import React, { useState } from 'react';
import { t, num } from '../../i18n';
import { useShop } from '../../context/ShopContext';
import { useCart } from '../../context/CartContext';
import { X, Check, Truck, Building2, CreditCard, MessageCircle } from 'lucide-react';

export const CheckoutModal: React.FC = () => {
  const { isCheckoutOpen, setIsCheckoutOpen, addOrder, products } = useShop();
  const { cart, subtotal, clearCart, freeShippingThreshold } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'pickup'>('cod');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    city: 'Marrakech',
    address: '',
    notes: ''
  });
  const [isOrderComplete, setIsOrderComplete] = useState(false);
  const [orderRef, setOrderRef] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [orderError, setOrderError] = useState('');

  if (!isCheckoutOpen) return null;

  // The customer collects the order at the showroom: no address to give
  const isPickup = paymentMethod === 'pickup';
  const city = isPickup ? 'Marrakech' : formData.city;
  const address = isPickup ? 'Retrait au showroom' : formData.address;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    // Stock may have changed since the product was put in the cart
    const soldOut = cart.filter(i => !(products.find(p => p.id === i.product.id) || i.product).inStock);
    if (soldOut.length) {
      setOrderError(t('En rupture de stock : {0}. Retirez ce produit du panier pour commander.', soldOut.map(i => i.product.name).join(', ')));
      return;
    }
    setOrderError('');
    setIsSending(true);
    
    // Save Order to Supabase & Context Store
    try {
      const createdOrderId = await addOrder({
        customerName: formData.fullName,
        customerPhone: formData.phone,
        city,
        address,
        paymentMethod,
        totalAmount: subtotal,
        items: cart.map(i => ({
          id: i.product.id,
          name: i.product.name,
          quantity: i.quantity,
          price: i.product.price
        }))
      });
      setOrderRef(createdOrderId);
      setIsOrderComplete(true);
    } catch (err) {
      console.error('Order creation error:', err);
      setOrderError(t('Votre commande n\'a pas pu être enregistrée. Réessayez, ou contactez-nous sur WhatsApp au +212 701 896 033.'));
    } finally {
      setIsSending(false);
    }
  };

  const handleSendWhatsAppConfirmation = () => {
    const itemsList = cart.map(i => `- ${i.product.name} (x${i.quantity})`).join('\n');
    const message = encodeURIComponent(
      t('Bonjour AKABLISHOP, je valide ma commande N° *{0}*\n\n*Client:* {1}\n*Téléphone:* {2}\n*Ville:* {3}\n*Adresse:* {4}\n\n*Articles:*\n{5}\n\n*Total:* {6} DH\n*Mode de paiement:* {7}',
        orderRef, formData.fullName, formData.phone, city, isPickup ? t(address) : address, itemsList, num(subtotal),
        t(paymentMethod === 'cod' ? 'Paiement à la livraison' : paymentMethod === 'bank' ? 'Virement bancaire' : 'Retrait au showroom Marrakech'))
    );
    window.open(`https://wa.me/212701896033?text=${message}`, '_blank');
    clearCart();
    setIsCheckoutOpen(false);
    setIsOrderComplete(false);
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm enter-fade"
        onClick={() => setIsCheckoutOpen(false)}
      />

      <div className="relative w-full max-w-2xl enter-pop bg-white rounded-3xl shadow-2xl overflow-hidden z-50">
        
        {/* Modal Header */}
        <div className="p-5 sm:px-8 sm:py-6 border-b border-black/10 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold font-display text-black">{t('Finaliser votre commande')}</h2>
            <p className="text-sm text-black/70 mt-1">{t('AKABLISHOP • Matériel Audiovisuel au Maroc')}</p>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            aria-label={t('Fermer')}
            className="w-10 h-10 rounded-full bg-mist text-black hover:bg-black hover:text-brand flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-8 max-h-[80vh] overflow-y-auto">
          {!isOrderComplete ? (
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              
              {/* Payment Method Selector */}
              <div className="space-y-3">
                <label className="block text-lg font-bold text-black">
                  {t('1. Mode de paiement')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'cod', label: t('Paiement à la livraison'), sub: t('Espèces à la réception'), icon: Truck },
                    { id: 'bank', label: t('Virement bancaire'), sub: t('RIB fourni après validation'), icon: CreditCard },
                    { id: 'pickup', label: t('Retrait au showroom'), sub: t('Magasin N°7, Bayt Elkheir 2, Azli'), icon: Building2 }
                  ].map(method => {
                    const Icon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        type="button"
                        key={method.id}
                        aria-pressed={active}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-colors flex items-center gap-3 sm:block ${
                          active
                            ? 'bg-brand border-brand text-black'
                            : 'bg-white border-black/10 text-black hover:border-black'
                        }`}
                      >
                        <Icon className={`w-6 h-6 flex-shrink-0 sm:mb-3 ${active ? 'text-black' : ''}`} />
                        <span className="block">
                          <span className="block text-sm font-bold leading-snug">{method.label}</span>
                          <span className="block text-xs text-black/80 mt-0.5 sm:mt-1">{method.sub}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shipping Address & Customer Info Form */}
              <div className="space-y-4 pt-4 border-t border-black/10">
                <label className="block text-lg font-bold text-black">
                  {isPickup ? t('2. Vos coordonnées') : t('2. Coordonnées de livraison')}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="commande-1" className="block text-xs font-semibold text-black mb-1.5">{t('Nom et Prénom *')}</label>
                    <input id="commande-1"
                      type="text"
                      required
                      placeholder={t('Ex: Youssef Benjelloun')}
                      value={formData.fullName}
                      onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="commande-2" className="block text-xs font-semibold text-black mb-1.5">{t('Téléphone / WhatsApp *')}</label>
                    <input id="commande-2"
                      type="tel"
                      required
                      placeholder={t('Ex: 0701896033')}
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl field text-sm"
                    />
                  </div>
                </div>

                {!isPickup && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="commande-3" className="block text-xs font-semibold text-black mb-1.5">{t('Ville *')}</label>
                    <select id="commande-3"
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl field text-sm cursor-pointer"
                    >
                      <option value="Marrakech">Marrakech</option>
                      <option value="Casablanca">{t('Casablanca')}</option>
                      <option value="Rabat">{t('Rabat')}</option>
                      <option value="Agadir">{t('Agadir')}</option>
                      <option value="Tanger">{t('Tanger')}</option>
                      <option value="Fes">{t('Fès')}</option>
                      <option value="Oujda">{t('Oujda')}</option>
                      <option value="Autre Ville">{t('Autre Ville au Maroc')}</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="commande-4" className="block text-xs font-semibold text-black mb-1.5">{t('Adresse de livraison complète *')}</label>
                    <input id="commande-4"
                      type="text"
                      required
                      placeholder={t('Quartier, Rue, N° d\'appartement...')}
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl field text-sm"
                    />
                  </div>
                </div>}
              </div>

              {/* Order Items Summary */}
              <div className="p-5 rounded-2xl bg-mist space-y-2">
                <div className="flex items-center justify-between text-sm text-black font-semibold">
                  <span>{t('Résumé (')}{cart.length} {cart.length > 1 ? t('articles') : t('article')})</span>
                  <span className="text-black text-xl font-extrabold font-display">{num(subtotal)}{' '}{t('DH')}</span>
                </div>
                <div className="text-xs text-black/80 space-y-1.5">
                  {cart.map(i => (
                    <div key={i.product.id} className="flex justify-between gap-3">
                      <span className="truncate min-w-0">{i.product.name}{' '}{t('(x')}{i.quantity})</span>
                      <span className="whitespace-nowrap">{num((i.product.price * i.quantity))}{' '}{t('DH')}</span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 pt-2 border-t border-black/10">
                    <span>{isPickup ? t('Retrait') : t('Livraison')}</span>
                    <span className="whitespace-nowrap font-semibold text-black">{isPickup ? t('Au showroom') : subtotal >= freeShippingThreshold ? t('Offerte') : t('À confirmer avec vous')}</span>
                  </div>
                  <p>{t('Prix en dirhams, TVA incluse.')}</p>
                </div>
              </div>

              {orderError && <p role="alert" className="p-4 rounded-xl bg-brand text-black text-sm font-semibold">{orderError}</p>}

              <button
                type="submit"
                disabled={isSending}
                className="btn-main disabled:opacity-50 w-full btn-y"
              >
                {isSending ? t('Envoi en cours…') : t('Confirmer la commande ({0} DH)', num(subtotal))}
              </button>
            </form>
          ) : (
            /* Order Completion Confirmation Screen */
            <div className="text-center py-8 space-y-6">
              <div className="khatam w-16 h-16 bg-brand text-black flex items-center justify-center mx-auto enter-pop">
                <Check className="w-8 h-8" />
              </div>

              <div>
                <span className="text-sm font-medium text-black/70">{t('Commande enregistrée')}</span>
                <h3 className="text-3xl font-extrabold font-display text-black mt-1">{t('Merci pour votre confiance !')}</h3>
                <p className="text-sm text-black/80 max-w-md mx-auto mt-3">
                  {t('Votre référence de commande est')}{' '}<strong className="text-black font-mono whitespace-nowrap">{orderRef}</strong>{t('. Un conseiller AKABLISHOP vous contactera dans les plus brefs délais.')}
                </p>
              </div>

              <div className="max-w-md mx-auto space-y-3">
                <button
                  onClick={handleSendWhatsAppConfirmation}
                  className="btn-main w-full btn-y"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('Envoyer la confirmation sur WhatsApp')}</span>
                </button>

                <button
                  onClick={() => { clearCart(); setIsCheckoutOpen(false); setIsOrderComplete(false); }}
                  className="btn-main w-full btn-o"
                >
                  {t('Fermer la fenêtre')}
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

