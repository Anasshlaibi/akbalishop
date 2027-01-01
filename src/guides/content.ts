// Questions buyers really ask, answered with products of the shop.
// Never write a price here (they come from the catalogue), nor a fact the owner has not confirmed
// (warranty length, returns, shipping abroad, rental deposit).
import type { Guide } from './store';

export const HUB = {
  fr: {
    name: 'Guides d’achat',
    title: 'Guides d’achat photo et vidéo au Maroc | AKABLISHOP',
    description: 'Quelle caméra choisir, quel micro, où acheter à Marrakech : des réponses simples, avec les prix en dirhams et le matériel disponible chez AKABLISHOP.',
    h1: 'Guides d’achat photo et vidéo',
    answer: 'Des réponses simples aux questions que l’on nous pose le plus, avec du matériel disponible à Marrakech et les prix en dirhams.'
  },
  en: {
    name: 'Buying guides',
    title: 'Camera buying guides for Morocco | AKABLISHOP Marrakech',
    description: 'Which camera to choose, which microphone, where to buy in Marrakech: simple answers, with prices in dirhams and gear available at AKABLISHOP.',
    h1: 'Camera and video buying guides',
    answer: 'Simple answers to the questions we hear most, with gear available in Marrakech and prices in dirhams.'
  }
};

export const GUIDES: Guide[] = [
  {
    key: 'marrakech',
    products: [],
    shelves: ['cameras', 'objectifs', 'audio', 'eclairage', 'stabilisateurs', 'accessoires'],
    fr: {
      slug: 'ou-acheter-materiel-photo-marrakech',
      name: 'Où acheter du matériel photo à Marrakech ?',
      title: 'Où acheter du matériel photo et vidéo à Marrakech ? | AKABLISHOP',
      description: 'Adresse, horaires, livraison et paiement : comment acheter une caméra, un objectif ou un micro à Marrakech chez AKABLISHOP, au showroom ou en ligne.',
      h1: 'Où acheter du matériel photo et vidéo à Marrakech ?',
      answer: 'AKABLISHOP est un magasin de matériel photo et vidéo à Marrakech. Le showroom se trouve au Magasin N°7, Imm. E, Bayt Elkheir 2-177, Azli. Il est ouvert du lundi au samedi de 11h00 à 21h00, et le dimanche sur rendez-vous. On peut aussi commander sur akablishop.ma, avec livraison partout au Maroc.',
      picks: [],
      advice: [
        ['Au showroom', 'Venez voir le matériel et poser vos questions avant de choisir. Pour un produit précis, écrivez-nous d’abord sur WhatsApp au +212 701 896 033 : il sera prêt à votre arrivée.'],
        ['En ligne', 'Choisissez sur le site, ajoutez au panier et donnez votre adresse. La livraison est gratuite à partir de 2 000 DH d’achat.'],
        ['Neuf ou occasion', 'Le magasin vend du matériel neuf et quelques pièces d’occasion, toujours signalées par la mention « Occasion » sur le produit.']
      ],
      questions: [
        ['Quelles marques trouve-t-on chez AKABLISHOP ?', 'Sony, Canon, Nikon, Fujifilm, DJI, Insta360, GoPro, Godox, Røde, Hollyland, 7Artisans, Lexar et SanDisk, entre autres.'],
        ['Livrez-vous à Casablanca, Rabat, Agadir ou Tanger ?', 'Oui, la livraison se fait partout au Maroc. Elle est gratuite à partir de 2 000 DH.'],
        ['Comment payer ?', 'À la livraison ou par virement bancaire. Les prix affichés sont en dirhams, TVA incluse.'],
        ['Peut-on louer du matériel ?', 'Oui. Le matériel à louer et les tarifs à la journée sont sur la page Location de matériel, et le devis se demande sur WhatsApp.']
      ]
    },
    en: {
      slug: 'where-to-buy-camera-gear-marrakech',
      name: 'Where to buy camera gear in Marrakech?',
      title: 'Where to buy camera gear in Marrakech, Morocco | AKABLISHOP',
      description: 'Address, opening hours, hotel delivery and payment: how to buy a camera, lens, battery or microphone in Marrakech at AKABLISHOP, in store or online.',
      h1: 'Where to buy camera gear in Marrakech?',
      answer: 'AKABLISHOP is a photo and video store in Marrakech. The showroom is at Shop 7, Building E, Bayt Elkheir 2-177, Azli. It is open Monday to Saturday from 11 am to 9 pm, and on Sunday by appointment. You can also order on akablishop.ma and have it delivered to your hotel, riad or film set.',
      picks: [],
      advice: [
        ['At the showroom', 'Come and see the gear and ask your questions before you choose. If you need something specific, write to us first on WhatsApp at +212 701 896 033 and it will be ready when you arrive.'],
        ['Delivered to you', 'Order on the site and give the name of your hotel, riad or set as the address. Delivery is free from 2,000 MAD, anywhere in Morocco.'],
        ['Forgot or broke something?', 'Batteries, memory cards, chargers, filters and tripods are in the accessories section. Check the exact model written on your camera or battery before you order.']
      ],
      questions: [
        ['Which brands do you sell?', 'Sony, Canon, Nikon, Fujifilm, DJI, Insta360, GoPro, Godox, Røde, Hollyland, 7Artisans, Lexar and SanDisk, among others.'],
        ['How do I pay?', 'In cash on delivery, or by bank transfer. Prices are in Moroccan dirhams (MAD) and include VAT.'],
        ['Is someone there on Sunday?', 'Yes, by appointment. Send a message on WhatsApp to agree on a time.'],
        ['Do you ship outside Morocco?', 'Ask us on WhatsApp before you order, and we will tell you what is possible for your country.']
      ]
    }
  },
  {
    key: 'debutant',
    products: ['prod-1786886509356', 'prod-1798700648567', 'prod-1786886688424', 'prod-1798700008008'],
    max: 10000,
    shelves: ['cameras', 'objectifs', 'accessoires'],
    fr: {
      slug: 'quel-appareil-photo-debutant-maroc',
      name: 'Quel appareil photo pour débuter à moins de 10 000 DH ?',
      title: 'Appareil photo débutant à moins de 10 000 DH au Maroc | AKABLISHOP',
      description: 'Canon R50, Nikon Z30, Canon R100 ou Canon 2000D : quel appareil photo choisir pour débuter au Maroc avec moins de 10 000 DH, objectif compris.',
      h1: 'Quel appareil photo pour débuter à moins de 10 000 DH ?',
      answer: 'Pour la plupart des débutants, nous conseillons le Canon EOS R50 avec son objectif 18-45 mm : il est léger, simple, et il fait aussi bien la photo que la vidéo 4K. Si vous filmez surtout, regardez le Nikon Z30. Si le budget est serré, le Canon EOS R100 suffit pour apprendre la photo.',
      picks: [
        ['Le meilleur choix pour débuter', 'Un viseur, un écran tactile orientable et une mise au point qui suit les yeux. Il filme en 4K, et l’objectif est compris.'],
        ['Pour ceux qui filment surtout', 'Un écran qui se tourne vers vous et une bonne prise en main. Il n’a pas de viseur, ce qui gêne un peu en photo en plein soleil.'],
        ['Le plus léger pour apprendre la photo', 'Un vrai viseur et la même famille d’objectifs Canon RF que le R50. Son écran est fixe et non tactile, donc il est moins pratique pour se filmer.'],
        ['Le plus petit prix', 'Un reflex classique à viseur optique, avec beaucoup d’objectifs Canon EF et EF-S disponibles. La vidéo s’arrête au Full HD.']
      ],
      advice: [
        ['Gardez un peu de budget', 'Une carte mémoire, une deuxième batterie et un sac sont utiles dès le premier jour. Comptez-les avant de choisir le boîtier.'],
        ['L’objectif compte plus que le boîtier', 'Commencez avec l’objectif du kit. Quand vous saurez ce que vous aimez photographier, un objectif lumineux changera plus vos images qu’un nouveau boîtier.'],
        ['Hybride ou reflex ?', 'Les marques sortent aujourd’hui leurs nouveaux modèles en hybride. Un reflex reste un bon outil pour apprendre à petit prix.']
      ],
      questions: [
        ['Les objectifs sont-ils compris ?', 'Oui, les appareils de cette page sont vendus avec un objectif. Le nom du produit indique lequel.'],
        ['Peut-on faire des vidéos YouTube avec ces appareils ?', 'Oui, surtout avec le Canon R50 et le Nikon Z30, dont l’écran se tourne vers vous. Ajoutez un micro : le son compte autant que l’image.'],
        ['Peut-on essayer avant d’acheter ?', 'Passez au showroom à Marrakech, du lundi au samedi de 11h00 à 21h00. Écrivez-nous avant sur WhatsApp pour que le modèle soit prêt.']
      ]
    },
    en: {
      slug: 'best-beginner-camera-morocco',
      name: 'Best beginner camera under 10,000 MAD?',
      title: 'Best beginner camera under 10,000 MAD in Morocco | AKABLISHOP',
      description: 'Canon R50, Nikon Z30, Canon R100 or Canon 2000D: which first camera to buy in Morocco for under 10,000 MAD, lens included.',
      h1: 'Which beginner camera to buy in Morocco under 10,000 MAD?',
      answer: 'For most beginners we suggest the Canon EOS R50 with its 18-45mm lens: it is light, simple, and good at both photos and 4K video. If you mostly film, look at the Nikon Z30. On a tight budget, the Canon EOS R100 is enough to learn photography.',
      picks: [
        ['Best first camera', 'A viewfinder, a touch screen that turns towards you and focus that follows the eyes. It films in 4K, and the lens is included.'],
        ['For people who mostly film', 'The screen turns towards you and the grip is comfortable. There is no viewfinder, which makes photos in bright sun a little harder.'],
        ['The lightest way to learn photography', 'A real viewfinder and the same Canon RF lens family as the R50. Its screen is fixed and has no touch, so it is less handy for filming yourself.'],
        ['The lowest price', 'A classic DSLR with an optical viewfinder and a wide choice of Canon EF and EF-S lenses. Video stops at Full HD.']
      ],
      advice: [
        ['Keep some budget aside', 'A memory card, a second battery and a bag are useful from day one. Count them before you choose the camera.'],
        ['The lens matters more than the body', 'Start with the kit lens. Once you know what you like to shoot, a brighter lens will change your pictures more than a new body.'],
        ['Mirrorless or DSLR?', 'Brands now bring out their new models as mirrorless cameras. A DSLR is still a good, cheaper tool to learn with.']
      ],
      questions: [
        ['Is the lens included?', 'Yes, the cameras on this page are sold with a lens. The product name says which one.'],
        ['Can I make YouTube videos with these cameras?', 'Yes, especially with the Canon R50 and the Nikon Z30, whose screens turn towards you. Add a microphone: sound matters as much as the picture.'],
        ['Can I see it before I buy?', 'Visit the showroom in Marrakech, Monday to Saturday from 11 am to 9 pm. Write to us on WhatsApp first so the model is ready.']
      ]
    }
  },
  {
    key: 'createur',
    products: ['prod-1798700913783', 'prod-1798700014014', 'prod-1786663946956', 'prod-1798700218190'],
    shelves: ['cameras', 'audio', 'stabilisateurs'],
    fr: {
      slug: 'quelle-camera-youtube-instagram-maroc',
      name: 'Quelle caméra pour YouTube, TikTok et Instagram ?',
      title: 'Quelle caméra pour YouTube, TikTok et Instagram au Maroc ?',
      description: 'DJI Osmo Pocket 3, Canon R50 V, Sony ZV-E10 II ou caméra d’action : quelle caméra choisir pour créer du contenu au Maroc, avec les prix en dirhams.',
      h1: 'Quelle caméra pour YouTube, TikTok et Instagram ?',
      answer: 'Si vous filmez seul et en marchant, prenez la DJI Osmo Pocket 3 : elle tient dans la poche et son image reste stable. Si vous filmez surtout assis, face caméra, ou des produits, un appareil à objectifs interchangeables comme le Canon EOS R50 V ou le Sony ZV-E10 II donne plus de possibilités.',
      picks: [
        ['Pour filmer seul, partout', 'Un capteur 1 pouce sur une nacelle 3 axes : l’image reste stable quand vous marchez. L’écran tourne pour passer du format large au format vertical.'],
        ['Pour progresser avec des objectifs', 'Pensé pour la vidéo, avec un zoom motorisé grand-angle qui permet de se filmer à bout de bras. Il se fixe aussi à la verticale sur un trépied.'],
        ['Pour une image plus travaillée', 'Un capteur APS-C de 26 Mpx, la vidéo 4K jusqu’à 60 images par seconde en 10 bits et le grand choix d’objectifs Sony E.'],
        ['Pour le sport, la moto et la mer', 'Petite, solide et étanche. Elle se fixe sur un casque, un guidon ou une planche, là où les autres caméras ne vont pas.']
      ],
      advice: [
        ['Le son d’abord', 'On pardonne une image moyenne, pas une voix que l’on n’entend pas. Un petit micro sans fil est souvent le meilleur premier achat.'],
        ['La lumière ensuite', 'Une fenêtre suffit pour commencer. Le soir, une lampe LED avec une softbox donne une image propre et toujours la même.'],
        ['Votre téléphone peut suffire', 'S’il est récent, un micro et un stabilisateur pour smartphone améliorent déjà beaucoup vos vidéos, pour moins cher qu’une caméra.']
      ],
      questions: [
        ['Osmo Pocket 3 ou appareil hybride ?', 'La Pocket 3 pour bouger et aller vite. Un hybride pour flouter l’arrière-plan, changer d’objectif et faire aussi de la photo.'],
        ['Quelle caméra pour filmer des produits ?', 'Un hybride avec un objectif qui fait la mise au point de près, une lampe LED et un trépied. La stabilisation compte moins, car la caméra ne bouge pas.'],
        ['Livrez-vous partout au Maroc ?', 'Oui. La livraison est gratuite à partir de 2 000 DH, et vous pouvez payer à la livraison.']
      ]
    },
    en: {
      slug: 'best-camera-youtube-instagram-morocco',
      name: 'Which camera for YouTube, TikTok and travel videos?',
      title: 'Best camera for YouTube and travel videos in Morocco | AKABLISHOP',
      description: 'DJI Osmo Pocket 3, Canon R50 V, Sony ZV-E10 II or an action camera: which one to buy in Morocco for content and travel videos, with prices in dirhams.',
      h1: 'Which camera for YouTube, TikTok and travel videos?',
      answer: 'If you film alone and on the move, take the DJI Osmo Pocket 3: it fits in a pocket and the picture stays steady. If you mostly film sitting down, facing the camera, or filming products, a camera with interchangeable lenses such as the Canon EOS R50 V or Sony ZV-E10 II gives you more options.',
      picks: [
        ['For filming alone, anywhere', 'A 1-inch sensor on a 3-axis gimbal: the picture stays steady while you walk. The screen turns to switch from wide to vertical video.'],
        ['To grow with more lenses', 'Made for video, with a wide power zoom that lets you film yourself at arm’s length. It also mounts vertically on a tripod.'],
        ['For a more polished picture', 'A 26 MP APS-C sensor, 4K video up to 60 frames per second in 10-bit, and the wide choice of Sony E lenses.'],
        ['For the desert, the road and the sea', 'Small, tough and waterproof. It mounts on a helmet, a handlebar or a board, where other cameras cannot go.']
      ],
      advice: [
        ['Sound first', 'People forgive an average picture, not a voice they cannot hear. A small wireless microphone is often the best first purchase.'],
        ['Then light', 'A window is enough to start. In the evening, an LED light with a softbox gives a clean picture that always looks the same.'],
        ['Your phone may be enough', 'If it is recent, a microphone and a phone gimbal already improve your videos a lot, for less than a camera.']
      ],
      questions: [
        ['Osmo Pocket 3 or a mirrorless camera?', 'The Pocket 3 to move and work fast. A mirrorless camera to blur the background, change lenses and take photos too.'],
        ['Can you deliver to my hotel?', 'Yes, in Marrakech and anywhere in Morocco. Give the name of your hotel or riad as the address. Delivery is free from 2,000 MAD.'],
        ['Do I need a permit to fly a drone in Morocco?', 'Drones are restricted in Morocco, so check the official rules before you bring or fly one. The cameras on this page are not drones.']
      ]
    }
  },
  {
    key: 'micro',
    products: ['prod-1798700826706', 'prod-1786788976833', 'prod-1787271917633', 'prod-1798700269247'],
    shelves: ['audio', 'accessoires'],
    fr: {
      slug: 'quel-micro-sans-fil-maroc',
      name: 'Quel micro sans fil pour téléphone ou caméra ?',
      title: 'Quel micro sans fil choisir pour téléphone ou caméra ? Prix Maroc',
      description: 'Hollyland Lark A1, Lark M2, DJI Mic 3 ou RØDE Wireless Pro : quel micro sans fil choisir au Maroc pour un téléphone, une caméra, une interview.',
      h1: 'Quel micro sans fil pour téléphone ou caméra ?',
      answer: 'Pour un téléphone avec une prise USB-C, le Hollyland Lark A1 est un choix économique qui suffit pour parler face caméra. Pour utiliser le même micro avec un téléphone et un appareil photo, prenez le Hollyland Lark M2 Combo. Pour des interviews et un travail payé, choisissez le DJI Mic 3 ou le RØDE Wireless Pro.',
      picks: [
        ['Pour commencer avec un téléphone', 'Deux micros et un récepteur qui se branche directement sur la prise USB-C. Vérifiez la prise de votre téléphone avant d’acheter.'],
        ['Pour téléphone et caméra', 'Un micro très discret, environ 9 g par émetteur. La version Combo contient de quoi le brancher sur un téléphone et sur un appareil photo.'],
        ['Pour les interviews à deux', 'Deux émetteurs, un récepteur et un boîtier de charge. Chaque émetteur peut aussi enregistrer le son tout seul, ce qui sauve une prise si la liaison coupe.'],
        ['Pour les tournages professionnels', 'L’enregistrement 32 bits dans les émetteurs permet de rattraper un son trop fort ou trop faible au montage.']
      ],
      advice: [
        ['Regardez d’abord la prise', 'USB-C, Lightning ou jack 3,5 mm : c’est elle qui décide du modèle. Dites-nous votre téléphone ou votre caméra, et nous vérifions avec vous.'],
        ['Un ou deux micros ?', 'Un seul suffit si vous êtes toujours seul. Pour une interview ou un couple, prenez un kit avec deux émetteurs.'],
        ['Dehors, pensez au vent', 'Utilisez la petite bonnette en fourrure quand elle est fournie. Sans elle, le vent couvre la voix.']
      ],
      questions: [
        ['Un micro sans fil marche-t-il avec un iPhone ?', 'Oui. Les iPhone 15 et suivants ont une prise USB-C. Les modèles plus anciens ont une prise Lightning et demandent un récepteur Lightning.'],
        ['Peut-on brancher ces micros sur un appareil photo ?', 'Oui pour les kits avec un récepteur à sortie jack, comme le Lark M2 Combo, si l’appareil a une entrée micro. Le Lark A1 de cette page est prévu pour l’USB-C.'],
        ['Où acheter un micro sans fil à Marrakech ?', 'Au showroom AKABLISHOP à Azli, du lundi au samedi de 11h00 à 21h00, ou en ligne avec livraison partout au Maroc.']
      ]
    },
    en: {
      slug: 'best-wireless-microphone-morocco',
      name: 'Which wireless microphone for a phone or camera?',
      title: 'Which wireless microphone to buy in Morocco? | AKABLISHOP',
      description: 'Hollyland Lark A1, Lark M2, DJI Mic 3 or RØDE Wireless Pro: which wireless microphone to buy in Morocco for a phone, a camera or an interview.',
      h1: 'Which wireless microphone for a phone or camera?',
      answer: 'For a phone with a USB-C port, the Hollyland Lark A1 is an affordable choice and is enough for talking to the camera. To use one microphone with both a phone and a camera, take the Hollyland Lark M2 Combo. For interviews and paid work, choose the DJI Mic 3 or the RØDE Wireless Pro.',
      picks: [
        ['To start with a phone', 'Two microphones and a receiver that plugs straight into the USB-C port. Check the port of your phone before you buy.'],
        ['For phone and camera', 'A very discreet microphone, about 9 g per transmitter. The Combo version has what you need to connect it to a phone and to a camera.'],
        ['For two-person interviews', 'Two transmitters, a receiver and a charging case. Each transmitter can also record on its own, which saves a take if the signal drops.'],
        ['For professional shoots', '32-bit recording inside the transmitters lets you fix sound that is too loud or too quiet when you edit.']
      ],
      advice: [
        ['Look at the port first', 'USB-C, Lightning or 3.5 mm jack: it decides which model you need. Tell us your phone or camera and we will check with you.'],
        ['One microphone or two?', 'One is enough if you are always alone. For an interview or a couple, take a kit with two transmitters.'],
        ['Outdoors, think of the wind', 'Use the small furry cover when one is supplied. Without it, wind covers the voice.']
      ],
      questions: [
        ['Does a wireless microphone work with an iPhone?', 'Yes. iPhone 15 and later have a USB-C port. Older models have a Lightning port and need a Lightning receiver.'],
        ['Can I connect these microphones to a camera?', 'Yes with kits whose receiver has a jack output, such as the Lark M2 Combo, if the camera has a microphone input. The Lark A1 on this page is made for USB-C.'],
        ['Where can I buy a wireless microphone in Marrakech?', 'At the AKABLISHOP showroom in Azli, Monday to Saturday from 11 am to 9 pm, or online with delivery anywhere in Morocco.']
      ]
    }
  },
  {
    key: 'mariage',
    products: ['prod-1786664159956', 'prod-1786886257081', 'prod-1786663983275', 'prod-1786663870450'],
    shelves: ['cameras', 'objectifs', 'eclairage', 'stabilisateurs'],
    fr: {
      slug: 'quelle-camera-filmer-mariage-maroc',
      name: 'Quelle caméra pour filmer des mariages ?',
      title: 'Quelle caméra pour filmer des mariages au Maroc ? | AKABLISHOP',
      description: 'Sony a7 III, a7 IV, FX30 ou Canon R6 Mark II : quelle caméra choisir pour filmer et photographier des mariages au Maroc, avec les prix en dirhams.',
      h1: 'Quelle caméra pour filmer des mariages au Maroc ?',
      answer: 'Pour faire la photo et la vidéo de mariage avec un seul boîtier, nous conseillons le Canon EOS R6 Mark II ou le Sony Alpha 7 IV. Pour débuter avec moins de budget, le Sony a7 III reste un bon choix. Si vous ne faites que de la vidéo, regardez la Sony FX30.',
      picks: [
        ['Pour se lancer', 'Un plein format 24,2 Mpx stabilisé, avec deux emplacements de carte. Il filme en 4K jusqu’à 30 images par seconde.'],
        ['Photo et vidéo, à l’aise le soir', 'Un plein format 24,2 Mpx stabilisé qui filme en 4K jusqu’à 60 images par seconde. Très à l’aise dans les salles peu éclairées.'],
        ['Pour la vidéo seulement', 'Une caméra de cinéma compacte, avec la 4K jusqu’à 120 images par seconde pour de beaux ralentis. Son capteur Super 35 est moins à l’aise dans le noir qu’un plein format.'],
        ['Le plus polyvalent', 'Un plein format 33 Mpx avec la vidéo 4K 60p en 10 bits : plus de détails en photo et plus de liberté pour les couleurs au montage.']
      ],
      advice: [
        ['Prévoyez l’objectif', 'Ces produits sont des boîtiers nus. Pour un mariage, un zoom 24-70 mm ou 28-75 mm f/2,8 couvre presque toute la journée.'],
        ['Deux cartes, toujours', 'Les quatre boîtiers de cette page ont deux emplacements de carte. Enregistrez sur les deux en même temps : un mariage ne se refait pas.'],
        ['La salle est sombre', 'Une petite lampe LED sur la caméra et un objectif lumineux aident plus qu’un boîtier plus cher. Prenez aussi au moins trois batteries.']
      ],
      questions: [
        ['Faut-il un plein format pour les mariages ?', 'Non, mais il aide le soir et en intérieur. Avec un capteur plus petit, prenez des objectifs lumineux et ajoutez de la lumière.'],
        ['Faut-il un stabilisateur ?', 'Il est utile pour l’entrée des mariés et les plans en mouvement. Pour les discours et la cérémonie, un trépied ou un monopode suffit.'],
        ['Peut-on louer avant d’acheter ?', 'Oui, AKABLISHOP loue aussi du matériel à Marrakech. Les modèles et les tarifs à la journée sont sur la page Location de matériel.']
      ]
    },
    en: {
      slug: 'best-camera-weddings-morocco',
      name: 'Which camera for filming weddings?',
      title: 'Best camera for wedding films in Morocco | AKABLISHOP',
      description: 'Sony a7 III, a7 IV, FX30 or Canon R6 Mark II: which camera to buy in Morocco to film and photograph weddings, with prices in dirhams.',
      h1: 'Which camera for filming weddings in Morocco?',
      answer: 'To shoot both wedding photos and video with one body, we suggest the Canon EOS R6 Mark II or the Sony Alpha 7 IV. To start on a smaller budget, the Sony a7 III is still a good choice. If you only film, look at the Sony FX30.',
      picks: [
        ['To get started', 'A stabilised 24.2 MP full-frame camera with two card slots. It films in 4K up to 30 frames per second.'],
        ['Photo and video, at ease at night', 'A stabilised 24.2 MP full-frame camera that films in 4K up to 60 frames per second. Very comfortable in dim rooms.'],
        ['For video only', 'A compact cinema camera with 4K up to 120 frames per second for smooth slow motion. Its Super 35 sensor is less at ease in the dark than full frame.'],
        ['The most versatile', 'A 33 MP full-frame camera with 4K 60p video in 10-bit: more detail in photos and more freedom with colours when you edit.']
      ],
      advice: [
        ['Plan for the lens', 'These products are bodies only. For a wedding, a 24-70mm or 28-75mm f/2.8 zoom covers almost the whole day.'],
        ['Two cards, always', 'All four bodies on this page have two card slots. Record to both at once: a wedding cannot be done again.'],
        ['The room is dark', 'A small LED light on the camera and a bright lens help more than a dearer body. Take at least three batteries too.']
      ],
      questions: [
        ['Do I need full frame for weddings?', 'No, but it helps in the evening and indoors. With a smaller sensor, use bright lenses and add light.'],
        ['Do I need a gimbal?', 'It is useful for the couple’s entrance and moving shots. For speeches and the ceremony, a tripod or monopod is enough.'],
        ['Can you deliver to the venue?', 'Yes, anywhere in Morocco. Give the name of the hotel, riad or venue as the address, and write to us on WhatsApp if your date is close.']
      ]
    }
  }
];
