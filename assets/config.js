/* ==========================================================
   YOYO EVENT PRODUCTION — CONFIGURATION (tout ce qui se modifie est ici)
   ========================================================== */
window.SITE_CONFIG = {
  /* ---------- IDENTITÉ ---------- */
  name: "YOYO EVENT PRODUCTION",
  tagline: "DJ • SONORISATION • ÉCLAIRAGE • ÉVÉNEMENTIEL",
  heroPhrase: "Je transforme vos événements en moments inoubliables.",
  city: "Guadeloupe",
  zoneText: "Guadeloupe et alentours",
  citiesServed: [],                         // ex : ["Pointe-à-Pitre", "Le Gosier"] — laissez vide tant que non confirmé
  siteUrl: "https://yoyo-event-production.vercel.app",       // adresse du site en ligne

  /* ---------- CONTACT ---------- */
  phoneDisplay: "06 90 06 55 77",
  phoneTel: "+590690065577",
  WHATSAPP_NUMBER: "590690065577",          // format international sans + ni espaces (590 = Guadeloupe, sans le 0 initial)
  email: "deejayyoyo91@gmail.com",
  instagram: "deejay_yoyo",
  tiktok: "deejay_yoyo_",
  facebook: "",                             // [À COMPLÉTER] URL complète de votre page Facebook (masqué tant que vide)

  logo: "images/logo.png",                  // logo (PNG transparent, texte blanc) — vide = logo par défaut

  /* ---------- MÉDIAS ----------
     Déposez vos fichiers dans /images/... puis indiquez le chemin ici.
     Tant qu'un chemin est vide, un visuel lumineux de remplacement s'affiche.
     Formats conseillés : .webp ou .avif (1920 px max pour le hero, 1200 px ailleurs). */
  heroImage: "",                 // ex : "images/hero/hero.webp"
  heroVideo: "",                 // ex : "images/hero/hero.mp4" (facultatif, muet, < 8 Mo)
  aboutPhoto: "",                // ex : "images/about/moi.webp" — vide = la section s'affiche sans photo

  /* ---------- PRESTATIONS ---------- */
  services: [
    { title: "DJ", image: "", hue: [275, 215],
      text: "Une programmation musicale pensée pour votre public et votre ambiance.",
      items: ["Mariages", "Anniversaires", "Soirées privées", "Événements d'entreprise", "Soirées étudiantes", "Associations", "Événements divers"] },
    { title: "Sonorisation", image: "", hue: [215, 275],
      text: "Un son net et puissant, adapté à la taille de votre salle ou de votre extérieur.",
      items: ["Enceintes professionnelles", "Caissons de basses", "Microphones", "Console", "Matériel de diffusion", "Installation", "Démontage"] },
    { title: "Éclairage", image: "", hue: [320, 275],
      text: "Des lumières qui dessinent l'ambiance et donnent vie à la piste.",
      items: ["Projecteurs LED", "Jeux de lumière", "Éclairage d'ambiance", "Éclairage de piste", "Effets lumineux"] },
    { title: "Animation", image: "", hue: [340, 215],
      text: "Un accompagnement de votre soirée du début à la fin, au rythme de vos invités.",
      items: ["Animation musicale", "Microphone", "Accompagnement de la soirée", "Adaptation à l'ambiance souhaitée"] }
  ],

  /* ---------- TYPES D'ÉVÉNEMENTS ---------- */
  events: [
    { title: "Mariage", image: "", hue: [320, 275] },
    { title: "Anniversaire", image: "", hue: [275, 340] },
    { title: "Soirée privée", image: "", hue: [260, 215] },
    { title: "Événement professionnel", image: "", hue: [215, 250] },
    { title: "Soirée étudiante", image: "", hue: [300, 215] },
    { title: "Événement associatif", image: "", hue: [230, 320] },
    { title: "Sonorisation", image: "", hue: [215, 275] },
    { title: "Éclairage", image: "", hue: [330, 260] }
  ],

  /* ---------- MATÉRIEL (ne jamais inventer de marque : laissez [MODÈLE À AJOUTER]) ---------- */
  equipment: [
    { cat: "Son", image: "", hue: [215, 275],
      items: [{ name: "Enceintes", model: "RCF ART-915A" }, { name: "Caissons de basses", model: "RCF SUB 8003-AS MK3" }, { name: "Amplification", model: "[MODÈLE À AJOUTER]" }] },
    { cat: "DJ", image: "", hue: [275, 320],
      items: [{ name: "Contrôleur", model: "DDJ REV 7" }, { name: "Platines", model: "[MODÈLE À AJOUTER]" }, { name: "Table de mixage", model: "[MODÈLE À AJOUTER]" }, { name: "Casque", model: "[MODÈLE À AJOUTER]" }] },
    { cat: "Éclairage", image: "", hue: [320, 260],
      items: [{ name: "Projecteurs", model: "[MODÈLE À AJOUTER]" }, { name: "Jeux de lumière", model: "[MODÈLE À AJOUTER]" }, { name: "Effets", model: "[MODÈLE À AJOUTER]" }] },
    { cat: "Animation", image: "", hue: [340, 215],
      items: [{ name: "Microphones", model: "[MODÈLE À AJOUTER]" }, { name: "Accessoires", model: "[MODÈLE À AJOUTER]" }] }
  ],

  /* ---------- AFFICHAGE DES SECTIONS ---------- */
  showServices: false,                      // true = affiche la section « Mes prestations »
  showEquipment: false,                     // true = affiche la section « Mon matériel »
  showGallery: false,                       // true = affiche la galerie « Mes événements » (ajoutez d'abord vos photos)

  /* ---------- GALERIE (cat = catégorie du filtre ; src = chemin de votre photo) ---------- */
  galleryCategories: ["Mariages", "Anniversaires", "Soirées", "Événements professionnels", "Sonorisation", "Éclairage", "DJ"],
  gallery: [
    { cat: "Mariages", src: "", alt: "Mariage animé par YOYO EVENT PRODUCTION — piste de danse", hue: [320, 275], big: true },
    { cat: "DJ", src: "", alt: "YOYO EVENT PRODUCTION derrière ses platines", hue: [275, 215] },
    { cat: "Soirées", src: "", alt: "Soirée privée en Guadeloupe — jeux de lumière", hue: [215, 320] },
    { cat: "Éclairage", src: "", alt: "Éclairage LED d'ambiance sur une piste de danse", hue: [300, 215] },
    { cat: "Anniversaires", src: "", alt: "Anniversaire — ambiance festive et lumières", hue: [340, 260], big: true },
    { cat: "Sonorisation", src: "", alt: "Installation de sonorisation pour un événement", hue: [215, 275] },
    { cat: "Événements professionnels", src: "", alt: "Événement professionnel sonorisé", hue: [230, 200] },
    { cat: "Mariages", src: "", alt: "Première danse de mariage sous les lumières", hue: [330, 285] },
    { cat: "Soirées", src: "", alt: "Public sur la piste de danse", hue: [265, 330] },
    { cat: "DJ", src: "", alt: "Mixage en direct pendant une soirée", hue: [285, 210] },
    { cat: "Éclairage", src: "", alt: "Faisceaux lumineux et haze", hue: [200, 300] },
    { cat: "Anniversaires", src: "", alt: "Fête d'anniversaire animée", hue: [350, 270] }
  ],

  /* ---------- ÉTAPES ---------- */
  steps: [
    { n: "01", title: "Votre demande", text: "Vous m'expliquez votre projet." },
    { n: "02", title: "Échange", text: "Nous échangeons sur vos besoins et vos envies." },
    { n: "03", title: "Préparation", text: "Je prépare la prestation et le matériel adapté." },
    { n: "04", title: "Le jour J", text: "Installation, sonorisation, musique, éclairage et ambiance." }
  ],

  /* ---------- AVIS (uniquement de vrais avis !) ----------
     Remplacez chaque bloc par un vrai témoignage : { photo, name, event, stars (1-5), text }.
     Un avis dont "text" est vide s'affiche comme emplacement à compléter. */
  reviews: [
    { photo: "", name: "", event: "", stars: 5, text: "" },
    { photo: "", name: "", event: "", stars: 5, text: "" },
    { photo: "", name: "", event: "", stars: 5, text: "" }
  ],

  /* ---------- CARTE (facultatif) : collez l'URL "src" d'un iframe Google Maps ---------- */
  mapEmbedUrl: "",

  /* ---------- FORMULAIRE ---------- */
  eventTypes: ["Mariage", "Anniversaire", "Soirée privée", "Événement professionnel", "Soirée étudiante", "Événement associatif", "Autre"],
  prestations: [
    { label: "DJ" },
    { label: "Sonorisation" },
    { label: "Éclairage" },
    { label: "Animation" },
    { label: "DJ + Sonorisation" },
    { label: "Prestation complète" },
    { label: "Autre / Sur mesure" }
  ],
  budgets: ["Je ne sais pas encore", "Moins de 500 €", "500 € – 1 000 €", "1 000 € – 2 000 €", "Plus de 2 000 €"],
  floatingMessage: "Bonjour, je souhaiterais avoir des informations concernant une prestation DJ / sonorisation.",

  /* ---------- LÉGAL (à compléter) ---------- */
  legal: {
    owner: "Peggy GASTIN MARTOL",
    status: "Micro-entreprise",
    siret: "107 165 177 00018",
    address: "55 résidence Emmanuel Condo, 97122 Baie-Mahault, Guadeloupe",
    host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com"
  }
};
