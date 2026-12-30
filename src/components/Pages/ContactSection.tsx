import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, Check, FileText, Download, Loader2, Navigation } from 'lucide-react';

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const ORDERS_WA  = '212701896033';
const CONTACT_WA = '212701896033';
const SHEET_WEBHOOK_URL = ''; // paste your Google Apps Script URL here
// ─────────────────────────────────────────────────────────────────────────────

type FormTab = 'contact' | 'devis';

interface DevisData {
  name: string; phone: string; email: string;
  equipment: string; dates: string; budget: string; project: string;
}

function generateDevisRef() {
  return `AKB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

// The PDF maker is heavy: it is only downloaded when someone asks for a quote
const loadPdf = () => Promise.all([import('jspdf'), import('jspdf-autotable')]);

async function generatePDF(data: DevisData, ref: string) {
  const [{ default: jsPDF }, { default: autoTable }] = await loadPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFillColor(0, 0, 0);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 204, 51);
  doc.setFontSize(22); doc.setFont('helvetica', 'bold');
  doc.text('AKABLISHOP', 14, 18);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9); doc.setFont('helvetica', 'normal');
  doc.text('Matériel Audiovisuel Professionnel — Marrakech, Maroc', 14, 26);
  doc.text('+212 701 896 033  |  akablishopmarrakech@gmail.com  |  akablishop.ma', 14, 32);
  doc.setFillColor(255, 204, 51);
  doc.roundedRect(140, 8, 60, 22, 4, 4, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(8); doc.setFont('helvetica', 'bold');
  doc.text('DEMANDE DE DEVIS', 170, 16, { align: 'center' });
  doc.setFontSize(11); doc.text(ref, 170, 24, { align: 'center' });
  doc.setTextColor(89, 89, 89); doc.setFontSize(9); doc.setFont('helvetica', 'normal');
  doc.text(`Date : ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 14, 50);
  doc.setTextColor(0, 0, 0); doc.setFontSize(11); doc.setFont('helvetica', 'bold');
  doc.text('Informations Client', 14, 62);
  autoTable(doc, {
    startY: 66, head: [],
    body: [['Nom et Prénom', data.name], ['Téléphone', data.phone], ['Email', data.email || '—']],
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55, fillColor: [246, 246, 246] }, 1: { cellWidth: 125 } },
    styles: { fontSize: 10, cellPadding: 4, lineColor: [220, 220, 220], lineWidth: 0.3 },
    theme: 'grid',
  });
  const afterClient = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0);
  doc.text('Détails de la Demande', 14, afterClient);
  autoTable(doc, {
    startY: afterClient + 4, head: [],
    body: [['Matériel souhaité', data.equipment], ['Dates', data.dates || '—'], ['Budget (DH)', data.budget || '—']],
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70, fillColor: [246, 246, 246] }, 1: { cellWidth: 110 } },
    styles: { fontSize: 10, cellPadding: 4, lineColor: [220, 220, 220], lineWidth: 0.3 },
    theme: 'grid',
  });
  const afterDetails = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0);
  doc.text('Description du Projet', 14, afterDetails);
  doc.setFillColor(246, 246, 246); doc.setDrawColor(220, 220, 220);
  doc.roundedRect(14, afterDetails + 4, 182, 50, 3, 3, 'FD');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(40, 40, 40);
  doc.text(doc.splitTextToSize(data.project, 172), 19, afterDetails + 12);
  doc.setFillColor(0, 0, 0); doc.rect(0, 272, 210, 25, 'F');
  doc.setTextColor(200, 200, 200); doc.setFontSize(8); doc.setFont('helvetica', 'normal');
  doc.text("AKABLISHOP — Quartier Socoma, Ménara, 40150 Marrakech, Maroc", 105, 281, { align: 'center' });
  doc.text('Lundi–Samedi : 09h00–19h30  |  akablishop.ma', 105, 288, { align: 'center' });
  doc.save(`Devis_AKABLISHOP_${ref}.pdf`);
}

async function sendToGoogleSheets(data: DevisData & { ref: string }) {
  if (!SHEET_WEBHOOK_URL) return;
  try {
    await fetch(SHEET_WEBHOOK_URL, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch { /* silent */ }
}

export const ContactSection: React.FC = () => {
  const [activeForm, setActiveForm] = useState<FormTab>('contact');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [devisForm, setDevisForm] = useState<DevisData>({ name: '', phone: '', email: '', equipment: '', dates: '', budget: '', project: '' });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = encodeURIComponent(`Bonjour AKABLISHOP 👋\n\nNom: ${contactForm.name}\nTéléphone: ${contactForm.phone}\nEmail: ${contactForm.email}\n\nMessage:\n${contactForm.message}`);
    window.open(`https://wa.me/${CONTACT_WA}?text=${msg}`, '_blank');
    setSubmitted(true);
  };

  const handleDevisSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const ref = generateDevisRef();
    await generatePDF(devisForm, ref).catch(err => console.error('PDF error:', err));
    sendToGoogleSheets({ ...devisForm, ref });
    const msg = encodeURIComponent(
      `📋 *DEMANDE DE DEVIS — AKABLISHOP*\nRéf: *${ref}*\n\n👤 Nom: ${devisForm.name}\n📞 Téléphone: ${devisForm.phone}\n📧 Email: ${devisForm.email}\n\n🎬 Matériel: ${devisForm.equipment}\n📅 Dates: ${devisForm.dates || '—'}\n💰 Budget: ${devisForm.budget || '—'} DH\n\n📝 Projet:\n${devisForm.project}`
    );
    setTimeout(() => {
      window.open(`https://wa.me/${ORDERS_WA}?text=${msg}`, '_blank');
      setIsSubmitting(false);
      setSubmitted(true);
    }, 800);
  };

  return (
    <div className="enter-fade bg-white min-h-screen">

      {/* ── Page Header ── */}
      <div className="zellige bg-brand pt-12 pb-24 sm:pt-16 sm:pb-28 text-center px-4">
        <span className="text-sm font-semibold text-black">AKABLISHOP Marrakech</span>
        <h1 className="text-[2.25rem] leading-[1.05] sm:text-5xl font-extrabold font-display text-black mt-2 mb-3">Contactez Notre Équipe</h1>
        <p className="text-base text-black max-w-xl mx-auto [text-wrap:balance]">Appelez, WhatsApp, email ou naviguez jusqu'au showroom — choisissez votre moyen.</p>
      </div>

      {/* ── Quick Contact Icons Row ── */}
      <div className="relative px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-16">
        <div className="max-w-5xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

          {/* Call */}
          <a href="tel:+212701896033"
            className="group min-w-0 flex flex-col items-center gap-3 p-4 sm:p-6 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <Phone className="w-5 h-5" />
            </div>
            <div className="text-center min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/65">Appeler</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">+212 701 896 033</span>
            </div>
          </a>

          {/* WhatsApp */}
          <a href={`https://wa.me/${ORDERS_WA}?text=Bonjour AKABLISHOP, je souhaite des informations.`} target="_blank" rel="noopener noreferrer"
            className="group min-w-0 flex flex-col items-center gap-3 p-4 sm:p-6 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="text-center min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/65">WhatsApp</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">Message Direct</span>
            </div>
          </a>

          {/* Email */}
          <a href="mailto:akablishopmarrakech@gmail.com"
            className="group min-w-0 flex flex-col items-center gap-3 p-4 sm:p-6 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <Mail className="w-5 h-5" />
            </div>
            <div className="text-center min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/65">Email</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">akablishop<wbr />marrakech<wbr />@gmail.com</span>
            </div>
          </a>

          {/* Navigate */}
          <a href="https://www.google.com/maps?q=31.614086,-8.066086" target="_blank" rel="noopener noreferrer"
            className="group min-w-0 flex flex-col items-center gap-3 p-4 sm:p-6 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="text-center min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/65">Itinéraire</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">Showroom Marrakech</span>
            </div>
          </a>

        </div>
      </div>

      {/* ── Main Content: Map Left | Form Right — SAME SECTION, NO SCROLL ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* LEFT: Map + Info strip — fully visible, no scroll needed */}
          <div className="flex flex-col gap-4">

            {/* Map — large and prominent */}
            <div className="rounded-2xl overflow-hidden border border-black/10 bg-mist">
              <iframe
                title="AKABLISHOP Showroom Marrakech"
                src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3397.7216467166845!2d-8.068660724384689!3d31.614086174171206!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMzHCsDM2JzUwLjciTiA4wrAwMyc1Ny45Ilc!5e0!3m2!1sen!2sma!4v1790509519925!5m2!1sen!2sma"
                width="100%"
                height="320"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Info strip below map */}
            <div className="rounded-2xl bg-mist p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-full bg-brand text-black flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-black/65">Adresse</span>
                    <span className="text-sm font-semibold text-black leading-snug">Quartier Socoma, Ménara, 40150 Marrakech, Maroc</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-full bg-brand text-black flex-shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-black/65">Horaires</span>
                    <span className="text-sm font-semibold text-black">Lun – Sam : 09h00 – 19h30</span>
                    <span className="block text-xs text-black/65 mt-0.5">Dimanche : Sur rendez-vous</span>
                  </div>
                </div>

              </div>

              <a href={`https://wa.me/${ORDERS_WA}`} target="_blank" rel="noopener noreferrer"
                className="mt-5 w-full px-5 py-3 rounded-xl btn-k font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                <span>Discuter sur WhatsApp — Réponse immédiate</span>
              </a>
            </div>
          </div>

          {/* RIGHT: Form tabs — same height as map+info */}
          <div className="flex flex-col gap-4">

            {/* Tab switcher */}
            <div className="flex bg-mist rounded-xl p-1 gap-1">
              <button
                onClick={() => { setActiveForm('contact'); setSubmitted(false); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold transition-colors ${
                  activeForm === 'contact' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Nous Contacter
              </button>
              <button
                onClick={() => { setActiveForm('devis'); setSubmitted(false); loadPdf().catch(() => {}); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold transition-colors ${
                  activeForm === 'devis' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Demande de Devis
              </button>
            </div>

            {/* Form card */}
            <div className="flex-1 rounded-2xl card p-5 sm:p-7">
              {submitted ? (
                // On phones the card keeps the form's height and the message sticks in view, so it isn't lost above the screen
                <div className={activeForm === 'devis' ? 'max-lg:min-h-[45rem]' : 'max-lg:min-h-[31rem]'}>
                <div className="max-lg:sticky max-lg:top-36 flex flex-col items-center justify-center py-12 gap-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-brand text-black flex items-center justify-center enter-pop">
                    <Check className="w-7 h-7" />
                  </div>
                  <h2 className="text-2xl font-extrabold font-display text-black">
                    {activeForm === 'devis' ? 'Devis Envoyé !' : 'Message Envoyé !'}
                  </h2>
                  {activeForm === 'devis' && (
                    <p className="text-sm text-black/75 leading-relaxed">
                      ✅ PDF téléchargé<br />
                      ✅ Envoyé sur WhatsApp +212 701 896 033<br />
                      {SHEET_WEBHOOK_URL && '✅ Enregistré dans Google Sheets'}
                    </p>
                  )}
                  <button onClick={() => setSubmitted(false)}
                    className="px-6 py-3 rounded-xl btn-o text-sm font-semibold"
                  >
                    Nouvelle demande
                  </button>
                </div>
                </div>
              ) : activeForm === 'contact' ? (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h2 className="text-2xl font-extrabold text-black font-display">Envoyez-nous un Message</h2>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="champ-1" className="block text-xs font-semibold text-black mb-1.5">Nom *</label>
                      <input id="champ-1" type="text" required placeholder="Votre nom"
                        value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="champ-2" className="block text-xs font-semibold text-black mb-1.5">Téléphone *</label>
                      <input id="champ-2" type="tel" required placeholder="+212 6XX XXX XXX"
                        value={contactForm.phone} onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="champ-3" className="block text-xs font-semibold text-black mb-1.5">Email</label>
                    <input id="champ-3" type="email" placeholder="nom@exemple.com"
                      value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="champ-4" className="block text-xs font-semibold text-black mb-1.5">Message *</label>
                    <textarea id="champ-4" rows={5} required placeholder="Votre question ou demande..."
                      value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm resize-none"
                    />
                  </div>

                  <button type="submit"
                    className="w-full py-3.5 rounded-xl btn-y font-bold text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Envoyer via WhatsApp
                  </button>
                </form>
              ) : (
                <form onSubmit={handleDevisSubmit} className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-black font-display">Demande de Devis</h2>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-mist text-black text-xs font-medium">
                        <Download className="w-3 h-3" /> PDF auto-généré
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-mist text-black text-xs font-medium">
                        <MessageCircle className="w-3 h-3" /> WhatsApp +212 701 896 033
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="champ-5" className="block text-xs font-semibold text-black mb-1.5">Nom *</label>
                      <input id="champ-5" type="text" required placeholder="Votre nom"
                        value={devisForm.name} onChange={e => setDevisForm({ ...devisForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="champ-6" className="block text-xs font-semibold text-black mb-1.5">Téléphone *</label>
                      <input id="champ-6" type="tel" required placeholder="+212 6XX XXX XXX"
                        value={devisForm.phone} onChange={e => setDevisForm({ ...devisForm, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="champ-7" className="block text-xs font-semibold text-black mb-1.5">Email</label>
                    <input id="champ-7" type="email" placeholder="nom@exemple.com"
                      value={devisForm.email} onChange={e => setDevisForm({ ...devisForm, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="champ-8" className="block text-xs font-semibold text-black mb-1.5">Matériel souhaité *</label>
                    <input id="champ-8" type="text" required placeholder="Ex: Sony FX3, Godox SL60W, DJI RS3..."
                      value={devisForm.equipment} onChange={e => setDevisForm({ ...devisForm, equipment: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="champ-9" className="block text-xs font-semibold text-black mb-1.5">Dates</label>
                      <input id="champ-9" type="text" placeholder="Ex: 15–18 août"
                        value={devisForm.dates} onChange={e => setDevisForm({ ...devisForm, dates: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="champ-10" className="block text-xs font-semibold text-black mb-1.5">Budget (DH)</label>
                      <input id="champ-10" type="text" placeholder="Ex: 5 000 DH"
                        value={devisForm.budget} onChange={e => setDevisForm({ ...devisForm, budget: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="champ-11" className="block text-xs font-semibold text-black mb-1.5">Description du projet *</label>
                    <textarea id="champ-11" rows={3} required placeholder="Type de tournage, lieu, durée, équipe..."
                      value={devisForm.project} onChange={e => setDevisForm({ ...devisForm, project: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm resize-none"
                    />
                  </div>

                  <button type="submit" disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl btn-y disabled:opacity-60 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    {isSubmitting
                      ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Génération PDF...</span></>
                      : <><Send className="w-4 h-4" /><span>Générer Devis PDF & Envoyer WhatsApp</span></>
                    }
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

