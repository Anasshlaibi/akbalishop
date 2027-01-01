import { Section, dictionary, isEnglish } from '../i18n';

// Titles and descriptions of the shop's pages. Only facts already shown on the site.
export const SECTION_SEO: Record<string, Section> = {
  home: {
    name: 'AKABLISHOP',
    title: 'AKABLISHOP Marrakech | Vente et location matériel photo vidéo',
    description: 'AKABLISHOP, camera shop à Marrakech : caméras, objectifs, éclairage, micros et stabilisateurs. Vente, occasion et location, livraison partout au Maroc.'
  },
  boutique: {
    name: 'Boutique',
    title: 'Boutique matériel photo et vidéo au Maroc | AKABLISHOP',
    description: 'Tout le catalogue AKABLISHOP : caméras, objectifs, éclairage studio, micros, stabilisateurs et accessoires. Showroom à Marrakech, livraison partout au Maroc.'
  },
  cameras: {
    name: 'Caméras & Boîtiers',
    title: 'Caméras et appareils photo à Marrakech | AKABLISHOP',
    description: 'Boîtiers hybrides, caméras cinéma et caméras d’action Sony, Canon, Nikon et Insta360 chez AKABLISHOP à Marrakech. Livraison partout au Maroc.'
  },
  objectifs: {
    name: 'Objectifs',
    title: 'Objectifs photo et cinéma au Maroc | AKABLISHOP Marrakech',
    description: 'Objectifs photo et optiques cinéma pour montures Sony E, Nikon Z et Canon RF chez AKABLISHOP à Marrakech. Conseils au showroom, livraison partout au Maroc.'
  },
  eclairage: {
    name: 'Éclairage & Studio',
    title: 'Éclairage studio photo, softbox et LED au Maroc | AKABLISHOP',
    description: 'Projecteurs LED, softbox, flashs Godox et accessoires de studio pour la photo et la vidéo chez AKABLISHOP à Marrakech. Livraison partout au Maroc.'
  },
  audio: {
    name: 'Audio & Microphones',
    title: 'Micros sans fil et audio vidéo au Maroc | AKABLISHOP',
    description: 'Microphones sans fil et matériel audio pour interview, tournage et création de contenu chez AKABLISHOP à Marrakech. Livraison partout au Maroc.'
  },
  stabilisateurs: {
    name: 'Stabilisateurs & Gimbals',
    title: 'Stabilisateurs et gimbals DJI au Maroc | AKABLISHOP',
    description: 'Stabilisateurs et gimbals DJI pour caméras et smartphones chez AKABLISHOP à Marrakech. Livraison partout au Maroc, paiement à la livraison.'
  },
  accessoires: {
    name: 'Accessoires & Produits Divers',
    title: 'Accessoires photo et vidéo au Maroc | AKABLISHOP Marrakech',
    description: 'Batteries, cartes mémoire, filtres ND, trépieds, chargeurs et câbles pour vos tournages chez AKABLISHOP à Marrakech. Livraison partout au Maroc.'
  },
  occasions: {
    name: 'Occasions / Seconde Main',
    title: 'Matériel photo vidéo d’occasion au Maroc | AKABLISHOP',
    description: 'Caméras et matériel photo vidéo d’occasion contrôlés par AKABLISHOP à Marrakech. Consultez les pièces disponibles et contactez le showroom.'
  },
  location: {
    name: 'Location de Matériel',
    title: 'Location matériel audiovisuel à Marrakech | AKABLISHOP',
    description: 'Louez caméras, objectifs, éclairage et micros pour vos tournages à Marrakech et partout au Maroc. Tarifs à la journée et devis par WhatsApp.'
  },
  contact: {
    name: 'Contact & Showroom',
    title: 'Contact et showroom matériel photo à Marrakech | AKABLISHOP',
    description: 'Appelez, écrivez sur WhatsApp ou visitez le showroom AKABLISHOP à Marrakech. Du lundi au samedi, 11h00 à 21h00. Demande de devis en ligne.'
  }
};

export const sections = (): Record<string, Section> => (isEnglish() ? dictionary().sections : SECTION_SEO);
