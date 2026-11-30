// Libellés français des familles du catalogue (les données restent en anglais,
// les ancres sont dérivées du nom d'origine pour rester stables).
export const CATEGORY_LABELS: Record<string, string> = {
  "Agricultural Machinery": "Matériel agricole",
  "Construction Machinery": "Engins de chantier",
  "Brick Machine Series": "Machines à briques",
  "Trucks & Accessories": "Camions & accessoires",
  "Elevator / Lifting Series": "Levage & élévateurs",
  "Motorcycles & Tricycles": "Motos & tricycles",
  "Generators & Transformers": "Groupes électrogènes",
  "Other Products": "Autres équipements",
};

export const categoryLabel = (category: string) => CATEGORY_LABELS[category] ?? category;

// Sous-familles (deuxième niveau du catalogue), également affichées sur les fiches.
export const SUBCATEGORY_LABELS: Record<string, string> = {
  "Feed processing": "Aliments du bétail",
  "Harvesting (misc.)": "Récolte (divers)",
  "Mini tractors": "Mini tracteurs",
  "Mowing & raking": "Fauchage & andainage",
  "Post-harvest processing": "Traitement post-récolte",
  "Potato equipment": "Matériel pommes de terre",
  "Tillage & planting implements": "Travail du sol & semis",
  Tractors: "Tracteurs",
  "Transport & trailers": "Transport & remorques",
  "Walking tractors & power tillers": "Motoculteurs",
  "Block making machines": "Presses à blocs",
  "Brick machine accessories": "Accessoires machines à briques",
  "Handling & compaction": "Manutention & compactage",
  "Loaders & excavators": "Chargeuses & pelles",
  "Forklifts & stackers": "Chariots & gerbeurs",
  "Goods & material lifts": "Monte-charges",
  "Mobile lifting platforms": "Plateformes élévatrices",
  "Scaffolds & suspended platforms": "Échafaudages & nacelles",
  "Generators & pumps": "Groupes & pompes",
  Transformers: "Transformateurs",
  "Electric vehicles": "Véhicules électriques",
  "Motor tricycles": "Tricycles motorisés",
  Motorcycles: "Motos",
  "Concrete mixing & pumping": "Béton : malaxage & pompage",
  "Crushing machines": "Concasseurs",
  "Drilling rigs": "Foreuses",
  "Misc. machinery (gallery)": "Équipements divers",
  "Water treatment & packaging": "Eau & conditionnement",
  "Buses & coaches": "Bus & autocars",
  "Chassis, axles & spare parts": "Châssis, essieux & pièces",
  "HOWO trucks": "Camions HOWO",
  "Trailers & semi-trailers": "Remorques & semi-remorques",
  Trucks: "Camions",
  "Tyres (DOVROAD)": "Pneus (DOVROAD)",
};

export const subcategoryLabel = (subcategory: string | null, category: string) =>
  subcategory ? (SUBCATEGORY_LABELS[subcategory] ?? subcategory) : categoryLabel(category);

import { asset } from "@/lib/asset";

export const categorySlug = (category: string) => category.toLowerCase().replace(/\s+/g, "-");

// Visuels d'ambiance des tuiles de familles (une image par famille, cohérente).
export const CATEGORY_TILES: Record<string, string> = {
  "Agricultural Machinery": "/brand/tiles/agri.jpg",
  "Construction Machinery": "/brand/tiles/site.jpg",
  "Brick Machine Series": "/brand/tiles/brick.jpg",
  "Trucks & Accessories": "/brand/tiles/truck.jpg",
  "Elevator / Lifting Series": "/brand/tiles/lift.jpg",
  "Motorcycles & Tricycles": "/brand/tiles/moto.jpg",
  "Generators & Transformers": "/brand/tiles/gen.jpg",
  "Other Products": "/brand/tiles/crush.jpg",
};

export const categoryTile = (category: string) => {
  const tile = CATEGORY_TILES[category];
  return tile ? asset(tile) : undefined;
};

// Accroche courte par famille (page « Nos gammes »).
export const CATEGORY_INTRO: Record<string, string> = {
  "Agricultural Machinery":
    "Tracteurs de 20 à 100 ch, motoculteurs, charrues, semoirs, moissonneuses et matériel de récolte.",
  "Construction Machinery":
    "Chargeuses, pelles hydrauliques, compacteurs et matériel de terrassement pour chantiers et carrières.",
  "Brick Machine Series":
    "Presses à blocs et machines à briques, du manuel au semi-automatique, avec moules et accessoires.",
  "Trucks & Accessories":
    "Camions HOWO, bennes, citernes, porteurs, remorques et pièces de châssis.",
  "Elevator / Lifting Series": "Chariots élévateurs, monte-charges, nacelles et échafaudages suspendus.",
  "Motorcycles & Tricycles": "Motos utilitaires, tricycles motorisés et véhicules électriques de charge.",
  "Generators & Transformers": "Groupes électrogènes diesel, pompes et transformateurs de distribution.",
  "Other Products":
    "Concasseurs, foreuses, malaxeurs à béton, matériel de traitement d'eau et équipements divers.",
};
