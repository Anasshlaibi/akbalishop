import React, { useState } from 'react';
import { t, isEnglish, language } from '../../i18n';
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
  doc.text(t('Matériel Audiovisuel Professionnel — Marrakech, Maroc'), 14, 26);
  doc.text('+212 701 896 033  |  akablishopmarrakech@gmail.com  |  akablishop.ma', 14, 32);
  doc.setFillColor(255, 204, 51);
  doc.roundedRect(140, 8, 60, 22, 4, 4, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(8); doc.setFont('helvetica', 'bold');
  doc.text(t('DEMANDE DE DEVIS'), 170, 16, { align: 'center' });
  doc.setFontSize(11); doc.text(ref, 170, 24, { align: 'center' });
  doc.setTextColor(89, 89, 89); doc.setFontSize(9); doc.setFont('helvetica', 'normal');
  doc.text(`Date${isEnglish() ? '' : ' '}: ${new Date().toLocaleDateString(isEnglish() ? 'en-GB' : 'fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`, 14, 50);
  doc.setTextColor(0, 0, 0); doc.setFontSize(11); doc.setFont('helvetica', 'bold');
  doc.text(t('Informations Client'), 14, 62);
  autoTable(doc, {
    startY: 66, head: [],
    body: [[t('Nom et Prénom'), data.name], [t('Téléphone'), data.phone], ['Email', data.email || '—']],
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 55, fillColor: [246, 246, 246] }, 1: { cellWidth: 125 } },
    styles: { fontSize: 10, cellPadding: 4, lineColor: [220, 220, 220], lineWidth: 0.3 },
    theme: 'grid',
  });
  const afterClient = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0);
  doc.text(t('Détails de la Demande'), 14, afterClient);
  autoTable(doc, {
    startY: afterClient + 4, head: [],
    body: [[t('Matériel souhaité'), data.equipment], [t('Dates'), data.dates || '—'], [t('Budget (DH)'), data.budget || '—']],
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70, fillColor: [246, 246, 246] }, 1: { cellWidth: 110 } },
    styles: { fontSize: 10, cellPadding: 4, lineColor: [220, 220, 220], lineWidth: 0.3 },
    theme: 'grid',
  });
  const afterDetails = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 0, 0);
  doc.text(t('Description du Projet'), 14, afterDetails);
  doc.setFillColor(246, 246, 246); doc.setDrawColor(220, 220, 220);
  doc.roundedRect(14, afterDetails + 4, 182, 50, 3, 3, 'FD');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(40, 40, 40);
  doc.text(doc.splitTextToSize(data.project, 172), 19, afterDetails + 12);
  doc.setFillColor(0, 0, 0); doc.rect(0, 272, 210, 25, 'F');
  doc.setTextColor(200, 200, 200); doc.setFontSize(8); doc.setFont('helvetica', 'normal');
  doc.text(t("AKABLISHOP — Magasin N°7, Imm. E, Bayt Elkheir 2-177, Azli, Marrakech, Maroc"), 105, 281, { align: 'center' });
  doc.text(t('Lundi–Samedi : 11h00–21h00  |  akablishop.ma'), 105, 288, { align: 'center' });
  doc.save(`${isEnglish() ? 'Quote' : 'Devis'}_AKABLISHOP_${ref}.pdf`);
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
    const msg = encodeURIComponent(t('Bonjour AKABLISHOP 👋\n\nNom: {0}\nTéléphone: {1}\nEmail: {2}\n\nMessage:\n{3}', contactForm.name, contactForm.phone, contactForm.email, contactForm.message));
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
      t('📋 *DEMANDE DE DEVIS — AKABLISHOP*\nRéf: *{0}*\n\n👤 Nom: {1}\n📞 Téléphone: {2}\n📧 Email: {3}\n\n🎬 Matériel: {4}\n📅 Dates: {5}\n💰 Budget: {6} DH\n\n📝 Projet:\n{7}', ref, devisForm.name, devisForm.phone, devisForm.email, devisForm.equipment, devisForm.dates || '—', devisForm.budget || '—', devisForm.project)
    );
    setTimeout(() => {
      window.open(`https://wa.me/${ORDERS_WA}?text=${msg}`, '_blank');
      setIsSubmitting(false);
      setSubmitted(true);
    }, 800);
  };

  return (
    <div className="enter-fade bg-white min-h-screen">

      {/* Page header, like the shop pages */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="text-sm text-black/70 mb-2">{t('AKABLISHOP Marrakech')}</div>
        <h1 className="title font-display">{t('Contactez notre équipe')}</h1>
        <p className="mt-2 text-base text-black/80">{t('Par téléphone, WhatsApp, email ou au showroom.')}</p>
      </div>

      {/* Quick contact */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">

          {/* Call */}
          <a href="tel:+212701896033"
            className="group min-w-0 flex flex-col items-start sm:flex-row sm:items-center gap-3 p-4 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="khatam w-12 h-12 flex-none bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <Phone className="w-5 h-5" />
            </div>
            <div className="min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/70">{t('Appeler')}</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">+212 701 896 033</span>
            </div>
          </a>

          {/* WhatsApp */}
          <a href={`https://wa.me/${ORDERS_WA}?text=${encodeURIComponent(t('Bonjour AKABLISHOP, je souhaite des informations.'))}`} target="_blank" rel="noopener noreferrer"
            className="group min-w-0 flex flex-col items-start sm:flex-row sm:items-center gap-3 p-4 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="khatam w-12 h-12 flex-none bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/70">WhatsApp</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">{t('Message direct')}</span>
            </div>
          </a>

          {/* Email */}
          <a href="mailto:akablishopmarrakech@gmail.com"
            className="group min-w-0 flex flex-col items-start sm:flex-row sm:items-center gap-3 p-4 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="khatam w-12 h-12 flex-none bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/70">Email</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">akablishop<wbr />marrakech<wbr />@gmail.com</span>
            </div>
          </a>

          {/* Navigate */}
          <a href="https://www.google.com/maps?cid=10305479635804825605" target="_blank" rel="noopener noreferrer"
            className="group min-w-0 flex flex-col items-start sm:flex-row sm:items-center gap-3 p-4 rounded-2xl card card-hover cursor-pointer"
          >
            <div className="khatam w-12 h-12 flex-none bg-brand group-hover:bg-black text-black group-hover:text-brand flex items-center justify-center transition-all">
              <Navigation className="w-5 h-5" />
            </div>
            <div className="min-w-0 max-w-full">
              <span className="block text-xs font-medium text-black/70">{t('Itinéraire')}</span>
              <span className="block text-sm leading-snug font-bold text-black mt-0.5 [overflow-wrap:anywhere]">{t('Showroom Marrakech')}</span>
            </div>
          </a>

        </div>
      </div>

      {/* ── Main Content: Map Left | Form Right — SAME SECTION, NO SCROLL ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

          {/* LEFT: Map + Info strip — fully visible, no scroll needed */}
          <div className="flex flex-col gap-4">

            {/* Map — large and prominent */}
            <div className="rounded-2xl overflow-hidden border border-black/10 bg-mist">
              <iframe
                title={t('AKABLISHOP Showroom Marrakech')}
                src={`https://www.google.com/maps?cid=10305479635804825605&hl=${language()}&z=16&output=embed`}
                width="100%"
                className="block h-[240px] sm:h-[320px]"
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
                  <div className="khatam w-11 h-11 flex items-center justify-center bg-brand text-black flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-black/70">{t('Adresse')}</span>
                    <span className="text-sm font-semibold text-black leading-snug">{t('Magasin N°7, Imm. E, Bayt Elkheir 2-177, Azli, Marrakech, Maroc')}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="khatam w-11 h-11 flex items-center justify-center bg-brand text-black flex-shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-black/70">{t('Horaires')}</span>
                    <span className="text-sm font-semibold text-black">{t('Lun – Sam : 11h00 – 21h00')}</span>
                    <span className="block text-xs text-black/70 mt-0.5">{t('Dimanche : Sur rendez-vous')}</span>
                  </div>
                </div>

              </div>

              <a href={`https://wa.me/${ORDERS_WA}`} target="_blank" rel="noopener noreferrer"
                className="btn-main mt-5 w-full btn-k"
              >
                <MessageCircle className="w-4 h-4 flex-shrink-0" />
                <span>{t('Discuter sur WhatsApp')}</span>
              </a>
            </div>
          </div>

          {/* RIGHT: Form tabs — same height as map+info */}
          <div className="flex flex-col gap-4">

            {/* Tab switcher */}
            <div className="flex bg-mist rounded-xl p-1 gap-1">
              <button
                onClick={() => { setActiveForm('contact'); setSubmitted(false); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  activeForm === 'contact' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {t('Nous contacter')}
              </button>
              <button
                onClick={() => { setActiveForm('devis'); setSubmitted(false); loadPdf().catch(() => {}); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  activeForm === 'devis' ? 'bg-brand text-black' : 'text-black/70 hover:text-black'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                {t('Demande de devis')}
              </button>
            </div>

            {/* Form card */}
            <div className="flex-1 rounded-2xl card p-5 sm:p-7">
              {submitted ? (
                // On phones the card keeps the form's height and the message sticks in view, so it isn't lost above the screen
                <div className={activeForm === 'devis' ? 'max-lg:min-h-[45rem]' : 'max-lg:min-h-[31rem]'}>
                <div className="max-lg:sticky max-lg:top-36 flex flex-col items-center justify-center py-12 gap-4 text-center">
                  <div className="khatam w-16 h-16 bg-brand text-black flex items-center justify-center enter-pop">
                    <Check className="w-7 h-7" />
                  </div>
                  <h2 className="text-2xl font-extrabold font-display text-black">
                    {activeForm === 'devis' ? t('Devis envoyé !') : t('Message envoyé !')}
                  </h2>
                  {activeForm === 'devis' && (
                    <p className="text-sm text-black/80 leading-relaxed">
                      {t('✅ PDF téléchargé')}<br />
                      {t('✅ Envoyé sur WhatsApp +212 701 896 033')}<br />
                      {SHEET_WEBHOOK_URL && t('✅ Enregistré dans Google Sheets')}
                    </p>
                  )}
                  <button onClick={() => setSubmitted(false)}
                    className="btn-main btn-o"
                  >
                    {t('Nouvelle demande')}
                  </button>
                </div>
                </div>
              ) : activeForm === 'contact' ? (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h2 className="text-2xl font-extrabold font-display text-black">{t('Envoyez-nous un message')}</h2>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="champ-1" className="block text-xs font-semibold text-black mb-1.5">{t('Nom *')}</label>
                      <input id="champ-1" type="text" required placeholder={t('Votre nom')}
                        value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="champ-2" className="block text-xs font-semibold text-black mb-1.5">{t('Téléphone *')}</label>
                      <input id="champ-2" type="tel" required placeholder={t('+212 6XX XXX XXX')}
                        value={contactForm.phone} onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="champ-3" className="block text-xs font-semibold text-black mb-1.5">Email</label>
                    <input id="champ-3" type="email" placeholder={t('nom@exemple.com')}
                      value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="champ-4" className="block text-xs font-semibold text-black mb-1.5">{t('Message *')}</label>
                    <textarea id="champ-4" rows={5} required placeholder={t('Votre question ou demande...')}
                      value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm resize-none"
                    />
                  </div>

                  <button type="submit"
                    className="btn-main w-full btn-y"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t('Envoyer via WhatsApp')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleDevisSubmit} className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-extrabold font-display text-black">{t('Demande de devis')}</h2>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-mist text-black text-xs font-medium">
                        <Download className="w-3 h-3" />{' '}{t('PDF auto-généré')}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-mist text-black text-xs font-medium">
                        <MessageCircle className="w-3 h-3" />{' '}{t('WhatsApp +212 701 896 033')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="champ-5" className="block text-xs font-semibold text-black mb-1.5">{t('Nom *')}</label>
                      <input id="champ-5" type="text" required placeholder={t('Votre nom')}
                        value={devisForm.name} onChange={e => setDevisForm({ ...devisForm, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="champ-6" className="block text-xs font-semibold text-black mb-1.5">{t('Téléphone *')}</label>
                      <input id="champ-6" type="tel" required placeholder={t('+212 6XX XXX XXX')}
                        value={devisForm.phone} onChange={e => setDevisForm({ ...devisForm, phone: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="champ-7" className="block text-xs font-semibold text-black mb-1.5">Email</label>
                    <input id="champ-7" type="email" placeholder={t('nom@exemple.com')}
                      value={devisForm.email} onChange={e => setDevisForm({ ...devisForm, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="champ-8" className="block text-xs font-semibold text-black mb-1.5">{t('Matériel souhaité *')}</label>
                    <input id="champ-8" type="text" required placeholder={t('Ex: Sony FX3, Godox SL60W, DJI RS3...')}
                      value={devisForm.equipment} onChange={e => setDevisForm({ ...devisForm, equipment: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="champ-9" className="block text-xs font-semibold text-black mb-1.5">{t('Dates')}</label>
                      <input id="champ-9" type="text" placeholder={t('Ex: 15–18 août')}
                        value={devisForm.dates} onChange={e => setDevisForm({ ...devisForm, dates: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="champ-10" className="block text-xs font-semibold text-black mb-1.5">{t('Budget (DH)')}</label>
                      <input id="champ-10" type="text" placeholder={t('Ex: 5 000 DH')}
                        value={devisForm.budget} onChange={e => setDevisForm({ ...devisForm, budget: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl field text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="champ-11" className="block text-xs font-semibold text-black mb-1.5">{t('Description du projet *')}</label>
                    <textarea id="champ-11" rows={3} required placeholder={t('Type de tournage, lieu, durée, équipe...')}
                      value={devisForm.project} onChange={e => setDevisForm({ ...devisForm, project: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl field text-sm resize-none"
                    />
                  </div>

                  <button type="submit" disabled={isSubmitting}
                    className="btn-main w-full btn-y disabled:opacity-60"
                  >
                    {isSubmitting
                      ? <><Loader2 className="w-4 h-4 animate-spin" /><span>{t('Génération PDF...')}</span></>
                      : <><Send className="w-4 h-4" /><span>{t('Créer le devis PDF et envoyer sur WhatsApp')}</span></>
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

