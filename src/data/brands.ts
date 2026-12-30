export interface Brand {
  id: string;
  name: string;
  logo: string;
  description: string;
}

export const BRANDS: Brand[] = [
  {
    id: "sony",
    name: "Sony",
    logo: "/wp-content/uploads/brands/sony.png",
    description: "Leader des caméras cinéma Alpha & FX"
  },
  {
    id: "canon",
    name: "Canon",
    logo: "/wp-content/uploads/brands/canon.png",
    description: "Optiques et boîtiers professionnels EOS R"
  },
  {
    id: "nikon",
    name: "Nikon",
    logo: "/wp-content/uploads/brands/nikon.png",
    description: "Systèmes hybrides plein format Série Z"
  },
  {
    id: "rode",
    name: "Røde",
    logo: "/wp-content/uploads/brands/rode.png",
    description: "Microphones et enregistreurs audio pro"
  },
  {
    id: "godox",
    name: "Godox",
    logo: "/wp-content/uploads/brands/godox.png",
    description: "Éclairage vidéo LED & flashs studio"
  },
  {
    id: "dji",
    name: "DJI",
    logo: "/wp-content/uploads/brands/dji.png",
    description: "Drones et stabilisateurs Ronin"
  },
  {
    id: "gopro",
    name: "GoPro",
    logo: "/wp-content/uploads/brands/gopro.png",
    description: "Caméras d'action haute définition"
  },
  {
    id: "kfconcept",
    name: "K&F Concept",
    logo: "/wp-content/uploads/brands/kfconcept.png",
    description: "Filtres optiques ND, trépieds & bagues d'adaptation"
  }
];
