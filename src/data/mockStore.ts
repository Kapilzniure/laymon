// Safely encode local public image paths (handles Unicode ellipsis and apostrophes)
export const localImg = (rawPath: string) =>
  rawPath
    .split("/")
    .map((seg, i) => (i === 0 ? seg : encodeURIComponent(seg)))
    .join("/");

// ============================================================================
// CORE SIZES, CATEGORIES & TYPES
// ============================================================================
export const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type Size = (typeof sizes)[number];

export type Category =
  | "Boxy Hoodies"
  | "Crop Hoodies"
  | "Zipper Crops"
  | "Crop Full Sleeves"
  | "Sweatpants"
  | "Full Sleeves Tees"
  | "333 Tees"
  | "Atelier Outerwear"
  | "Atelier Dresses & Tops"
  | "Bottoms & Denim"
  | "Accessories & Footwear";

export type FitProfile = "Boxy" | "Cropped" | "Relaxed" | "Fitted" | "Wide-Leg" | "Tailored" | "One Size";
export type FitVibe = "Cropped Snug" | "Boxy Oversized";

export type FitPreference = {
  heightCm: number;
  weightKg: number;
  vibe: FitVibe;
  recommendedSize: Size;
  attached: boolean;
};

export type Product = {
  id: string;
  name: string;
  shortName: string;
  category: Category;
  color: string;
  colorCode: string;
  /** Pure-white front-facing hanger/product shot */
  image: string;
  /** 3/4 angled side-profile shot for the horizontal chrome hanging rail */
  railImage: string;
  /** Full editorial on-model photograph for hover swap & Inspector "On model" tab */
  modelImage: string;
  /** Fabric / stitching / hardware macro detail shot */
  macroImage: string;
  price: number;
  compareAt?: number;
  gsm: number;
  stock: Record<Size, number>;
  badge: string;
  drop: number;
  fit: FitProfile;
  fitNote: string;
  description: string;
  swatchGroup: string;
  womenswear?: boolean;
  onChromeRail?: boolean;
  featuredInGrid?: boolean;
};

const stdStock: Record<Size, number> = { XS: 4, S: 8, M: 12, L: 3, XL: 0, XXL: 4 };
const fullStock: Record<Size, number> = { XS: 5, S: 9, M: 14, L: 8, XL: 6, XXL: 5 };
const lowStock: Record<Size, number> = { XS: 1, S: 2, M: 3, L: 2, XL: 0, XXL: 1 };
const cropStock: Record<Size, number> = { XS: 6, S: 10, M: 12, L: 4, XL: 2, XXL: 0 };
const oneSizeStock: Record<Size, number> = { XS: 10, S: 10, M: 10, L: 10, XL: 10, XXL: 10 };

export const fallbackEditorialImage = localImg("/images/night-editorial.jpg");
export const campaignImage = localImg("/images2/Woman_turning_on_coastal_cliff_686cba08.jpg");
export const fallbackCampaignImage = localImg("/images2/Woman_turning_on_coastal_cliff_686cba08.jpg");

// ============================================================================
// 1. REAL LAYMON NEPAL LINEUP + ATELIER CAPSULE (UNIQUE LOCAL ASSETS)
// ============================================================================
export const products: Product[] = [
  // --- BOXY DESIGN WINTER HOODIE W/ EMBROIDERY — NPR 2,200 (was 2,700) ---
  {
    id: "black-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Black Boxy Hoodie",
    category: "Boxy Hoodies",
    color: "Black",
    colorCode: "#141417",
    image: localImg("/cutouts/rail-black-hoodie-front.png"),
    railImage: localImg("/cutouts/rail-black-hoodie-angled.png"),
    modelImage: localImg("/images/Young_adult_wearing_dark_hoodie_eb15e1e5.jpg"),
    macroImage: localImg("/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...stdStock },
    badge: "DROP 04",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM brushed winter fleece / tonal LAYMON chest embroidery",
    description:
      "Flagship 420 GSM boxy silhouette engineered in Nepal with high-density tonal embroidery, double-lined hood, and crisp cropped waist rib.",
    swatchGroup: "boxy-hoodie",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "burgundy-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Burgundy Boxy Hoodie",
    category: "Boxy Hoodies",
    color: "Burgundy",
    colorCode: "#682834",
    image: localImg("/cutouts/grid-burgundy-hoodie.png"),
    railImage: localImg("/cutouts/grid-burgundy-hoodie.png"),
    modelImage: localImg("/images2/Woman_wearing_red_streetwear_outfit_f9d37740.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...stdStock },
    badge: "BESTSELLER",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM brushed winter fleece / deep oxblood dye",
    description:
      "Rich oxblood-burgundy pigment cut wide across the shoulder with zero-sag heavy ribbing.",
    swatchGroup: "boxy-hoodie",
    featuredInGrid: true,
  },
  {
    id: "sage-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Sage Green Boxy Hoodie",
    category: "Boxy Hoodies",
    color: "Sage Green",
    colorCode: "#7c907f",
    image: localImg("/cutouts/grid-sage-hoodie.png"),
    railImage: localImg("/cutouts/grid-sage-hoodie.png"),
    modelImage: localImg("/images (6).jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...lowStock },
    badge: "LOW STOCK",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM washed sage / structured drop shoulder",
    description:
      "Sun-washed mineral sage fleece made for effortless daylight coastal runs and concrete evenings.",
    swatchGroup: "boxy-hoodie",
    featuredInGrid: true,
  },
  {
    id: "yellow-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Butter Yellow Boxy Hoodie",
    category: "Boxy Hoodies",
    color: "Butter Yellow",
    colorCode: "#ead487",
    image: localImg("/cutouts/rail-yellow-hoodie-front.png"),
    railImage: localImg("/cutouts/rail-yellow-hoodie-angled.png"),
    modelImage: localImg("/images2/Woman_adjusting_butter-cream_hoodie_85e001b0.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_texture_and_zipper_85eee5bb.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...fullStock },
    badge: "NEW SHADE",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM sunlit butter-cream wash",
    description:
      "Warm sunlit butter yellow pigment over our heavyweight Drop 04 block—a bright luxury departure.",
    swatchGroup: "boxy-hoodie",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "navy-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Navy Blue Boxy Hoodie",
    category: "Boxy Hoodies",
    color: "Navy Blue",
    colorCode: "#1d2a44",
    image: localImg("/cutouts/grid-navy-hoodie.png"),
    railImage: localImg("/cutouts/grid-navy-hoodie.png"),
    modelImage: localImg("/images/Models_wearing_oversized_hoodies_4dec9928.jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...fullStock },
    badge: "NEW",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM midnight navy / structured hood",
    description:
      "Deep studio navy finished with crisp tonal embroidery and heavyweight kangaroo pocket.",
    swatchGroup: "boxy-hoodie",
    featuredInGrid: true,
  },
  {
    id: "brown-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Espresso Suede Zip Hoodie",
    category: "Boxy Hoodies",
    color: "Brown",
    colorCode: "#584031",
    image: localImg("/cutouts/rail-brown-suede-front.png"),
    railImage: localImg("/cutouts/rail-brown-suede-angled.png"),
    modelImage: localImg("/images/Two_models_wearing_hoodies_e5f1fa10.jpg"),
    macroImage: localImg("/images/Hand_sliding_into_hoodie_pocket_06b10d4d.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...fullStock },
    badge: "NEW",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM roasted espresso fleece",
    description: "Warm chocolate-brown winter fleece built to pair with cream denim or ash sweats.",
    swatchGroup: "boxy-hoodie",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "grey-hoodie",
    name: "Boxy Design Winter Hoodie w/ Embroidery",
    shortName: "Mineral Blue Boxy Hoodie",
    category: "Boxy Hoodies",
    color: "Mineral Blue",
    colorCode: "#8aa0b2",
    image: localImg("/cutouts/grid-grey-hoodie.png"),
    railImage: localImg("/cutouts/grid-grey-hoodie.png"),
    modelImage: localImg("/images2/Woman_wearing_oversized_grey_hoodie_91a39d4a.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 2200,
    compareAt: 2700,
    gsm: 420,
    stock: { ...fullStock },
    badge: "ESSENTIAL",
    drop: 4,
    fit: "Boxy",
    fitNote: "420 GSM mineral grey fleece",
    description: "Architectural heather grey fleece cut with an oversized drop-shoulder drape.",
    swatchGroup: "boxy-hoodie",
    featuredInGrid: true,
  },

  // --- PREMIUM CROP & DROP-SHOULDER HOODIE — NPR 1,899 (was 2,500) ---
  {
    id: "pink-crop-hoodie",
    name: "Premium Crop & Drop-Shoulder Hoodie",
    shortName: "Blush Pink Crop Hoodie",
    category: "Crop Hoodies",
    color: "Pink",
    colorCode: "#e5a3b3",
    image: localImg("/images/Dusty_pink_cropped_boxy_hoodie_02ce40b1.jpg"),
    railImage: localImg("/images2/Pink_hoodie_hanging_on_hanger_d2699c55.jpg"),
    modelImage: localImg("/images (2).jpg"),
    macroImage: localImg("/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg"),
    price: 1899,
    compareAt: 2500,
    gsm: 400,
    stock: { ...cropStock },
    badge: "LINT-FREE",
    drop: 5,
    fit: "Cropped",
    fitNote: "Lint-free 400 GSM winter fleece / clean waist crop",
    description:
      "Cut clean at the high waist in lint-free brushed winter fleece. Dramatic shoulder drape meets crisp cropped balance.",
    swatchGroup: "crop-hoodie",
    womenswear: true,
  },
  {
    id: "charcoal-crop-hoodie",
    name: "Premium Crop & Drop-Shoulder Hoodie",
    shortName: "Charcoal Zip Crop Hoodie",
    category: "Crop Hoodies",
    color: "Black",
    colorCode: "#1c1c21",
    image: localImg("/cutouts/grid-charcoal-zip.png"),
    railImage: localImg("/cutouts/grid-charcoal-zip.png"),
    modelImage: localImg("/images/Girl_adjusting_hoodie_collar_a37feaaf.jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 1899,
    compareAt: 2500,
    gsm: 400,
    stock: { ...cropStock },
    badge: "WOMENS",
    drop: 5,
    fit: "Cropped",
    fitNote: "Lint-free 400 GSM / high-rise compatible",
    description: "Obsidian-charcoal lint-free crop hoodie designed to sit right above wide trousers.",
    swatchGroup: "crop-hoodie",
    womenswear: true,
    featuredInGrid: true,
  },

  // --- PINK ZIPPER CROP HOODIE (40–60KG FIT) — NPR 1,750 (was 2,250) ---
  {
    id: "pink-zipper-crop",
    name: "Pink Zipper Crop Hoodie (40–60kg Fit)",
    shortName: "Pink Double-Zip Crop",
    category: "Zipper Crops",
    color: "Dusty Pink",
    colorCode: "#d48d9b",
    image: localImg("/cutouts/rail-pink-zip-front.png"),
    railImage: localImg("/cutouts/rail-pink-zip-angled.png"),
    modelImage: localImg("/images2/Woman_adjusting_hoodie_in_studio_748ef022.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 1750,
    compareAt: 2250,
    gsm: 380,
    stock: { ...cropStock },
    badge: "40–60KG FIT",
    drop: 5,
    fit: "Cropped",
    fitNote: "Two-way silver zip / tailored 40–60kg silhouette",
    description:
      "Viral double-zip cropped silhouette calibrated for a sleek 40–60kg contour. Wear high-zipped or open over a ribbed baby tee.",
    swatchGroup: "zipper-crop",
    womenswear: true,
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "cherry-zipper-crop",
    name: "Pink Zipper Crop Hoodie (40–60kg Fit)",
    shortName: "Cherry Red Zip Crop",
    category: "Zipper Crops",
    color: "Cherry Red",
    colorCode: "#a72330",
    image: localImg("/cutouts/rail-cherry-zip-front.png"),
    railImage: localImg("/cutouts/rail-cherry-zip-angled.png"),
    modelImage: localImg("/images (9).jpg"),
    macroImage: localImg("/images2/Cotton_fleece_texture_and_zipper_85eee5bb.jpg"),
    price: 1750,
    compareAt: 2250,
    gsm: 380,
    stock: { ...lowStock },
    badge: "HOT DROP",
    drop: 5,
    fit: "Cropped",
    fitNote: "Two-way silver zip / cherry crimson",
    description: "High-voltage cherry red zip-up crop cut to frame high-waist cargos and skirts.",
    swatchGroup: "zipper-crop",
    womenswear: true,
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "blush-zip-hoodie",
    name: "Pink Zipper Crop Hoodie (40–60kg Fit)",
    shortName: "Bubblegum Zip Hoodie",
    category: "Zipper Crops",
    color: "Blush Pink",
    colorCode: "#ee9bb0",
    image: localImg("/images/Pink_zip-up_hoodie_hanging_d696b5e5.jpg"),
    railImage: localImg("/images2/Pink_hoodie_hanging_on_hanger_99922b10.jpg"),
    modelImage: localImg("/images2/Blonde_model_walking_in_pink_9257f7aa.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 1750,
    compareAt: 2250,
    gsm: 380,
    stock: { ...cropStock },
    badge: "NEW",
    drop: 5,
    fit: "Cropped",
    fitNote: "Soft brushed interior / silver hardware",
    description: "Playful blush-pink zip crop with clean boxy shoulders and cropped waist.",
    swatchGroup: "zipper-crop",
    womenswear: true,
  },

  // --- CROP FULL SLEEVES — NPR 1,350 ---
  {
    id: "beige-crop-sleeve",
    name: "Crop Full Sleeves",
    shortName: "Sand Beige Crop Top",
    category: "Crop Full Sleeves",
    color: "Beige",
    colorCode: "#d7cab3",
    image: localImg("/cutouts/grid-beige-top.png"),
    railImage: localImg("/cutouts/grid-beige-top.png"),
    modelImage: localImg("/images2/Woman_posing_near_white_doorframe_7645ab62.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 1350,
    gsm: 240,
    stock: { ...cropStock },
    badge: "NEW",
    drop: 5,
    fit: "Fitted",
    fitNote: "Second-skin stretch rib / long sculpted sleeve",
    description: "Warm sand-beige fitted full-sleeve crop designed to frame the collarbone cleanly.",
    swatchGroup: "crop-sleeve",
    womenswear: true,
    featuredInGrid: true,
  },
  {
    id: "green-crop-sleeve",
    name: "Crop Full Sleeves",
    shortName: "Forest Rib Crop Top",
    category: "Crop Full Sleeves",
    color: "Dark Green",
    colorCode: "#253e31",
    image: localImg("/cutouts/grid-green-sweater.png"),
    railImage: localImg("/cutouts/grid-green-sweater.png"),
    modelImage: localImg("/images2/Woman_posing_in_studio_corner_8cb643c9.jpg"),
    macroImage: localImg("/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg"),
    price: 1350,
    gsm: 240,
    stock: { ...cropStock },
    badge: "NEW",
    drop: 5,
    fit: "Fitted",
    fitNote: "Fine rib jersey / cropped waist",
    description: "Deep botanical green crop sleeve built for layering under trenches and boxy hoodies.",
    swatchGroup: "crop-sleeve",
    womenswear: true,
  },
  {
    id: "black-layered-crop",
    name: "Crop Full Sleeves",
    shortName: "Asymmetric Black Crop",
    category: "Crop Full Sleeves",
    color: "Black",
    colorCode: "#141417",
    image: localImg("/cutouts/grid-black-crop.png"),
    railImage: localImg("/cutouts/grid-black-crop.png"),
    modelImage: localImg("/images (14).jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 1350,
    gsm: 240,
    stock: { ...cropStock },
    badge: "WOMENS",
    drop: 5,
    fit: "Fitted",
    fitNote: "Asymmetric cut / sculpted shoulder",
    description: "Editorial asymmetric neckline crop cut in dense matte black stretch cotton.",
    swatchGroup: "crop-sleeve",
    womenswear: true,
    featuredInGrid: true,
  },

  // --- HEAVYWEIGHT WIDE-LEG & BASIC SWEATPANTS & BOTTOMS — NPR 1,800–2,400 ---
  {
    id: "black-pants",
    name: "Heavyweight Wide-Leg & Basic Sweatpants",
    shortName: "Tactical Wide Cargo Pants",
    category: "Sweatpants",
    color: "Black",
    colorCode: "#16161a",
    image: localImg("/cutouts/grid-black-pants.png"),
    railImage: localImg("/cutouts/grid-black-pants.png"),
    modelImage: localImg("/images/Model_walking_in_hoodie_and_2dddbc72.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 1800,
    gsm: 380,
    stock: { ...stdStock },
    badge: "ESSENTIAL",
    drop: 2,
    fit: "Wide-Leg",
    fitNote: "380 GSM heavyweight drape / stacked open hem",
    description:
      "Wide-leg studio silhouette engineered to stack sharply over chunky sneakers. Concealed waist drawcord.",
    swatchGroup: "wide-bottoms",
    featuredInGrid: true,
  },
  {
    id: "grey-pants",
    name: "Heavyweight Wide-Leg & Basic Sweatpants",
    shortName: "Pleated Sand Trousers",
    category: "Sweatpants",
    color: "Ash Grey",
    colorCode: "#b8b4aa",
    image: localImg("/cutouts/grid-grey-trousers.png"),
    railImage: localImg("/cutouts/grid-grey-trousers.png"),
    modelImage: localImg("/images/Male_model_wearing_grey_hoodie_943c6693.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 1800,
    gsm: 380,
    stock: { ...fullStock },
    badge: "ESSENTIAL",
    drop: 2,
    fit: "Wide-Leg",
    fitNote: "Tailored wide pleat / high-rise fall",
    description: "Clean-drape ash-sand studio trousers bridging streetwear ease and Parisian tailoring.",
    swatchGroup: "wide-bottoms",
    featuredInGrid: true,
  },
  {
    id: "wide-cargo-denim",
    name: "Wide Cargo Denim",
    shortName: "Wide Utility Cargo Denim",
    category: "Bottoms & Denim",
    color: "Washed Indigo",
    colorCode: "#364152",
    image: localImg("/cutouts/grid-cargo-denim.png"),
    railImage: localImg("/cutouts/grid-cargo-denim.png"),
    modelImage: localImg("/images (13).jpg"),
    macroImage: localImg("/images2/Denim_jeans_with_wallet_chains_f8472cbb.jpg"),
    price: 2450,
    gsm: 410,
    stock: { ...fullStock },
    badge: "ATELIER",
    drop: 4,
    fit: "Wide-Leg",
    fitNote: "13oz washed denim / bellows utility pockets",
    description: "Architectural wide-leg cargo denim with deep side pockets and straight puddle hem.",
    swatchGroup: "cargo-denim",
    featuredInGrid: true,
  },
  {
    id: "brown-pleated-trousers",
    name: "Pleated Sand & Espresso Trousers",
    shortName: "Brown Pleated Trousers",
    category: "Bottoms & Denim",
    color: "Espresso",
    colorCode: "#4d382c",
    image: localImg("/cutouts/grid-brown-trousers.png"),
    railImage: localImg("/cutouts/grid-brown-trousers.png"),
    modelImage: localImg("/images2/Female_model_in_runway_pose_36dd82d0.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_texture_and_zipper_85eee5bb.jpg"),
    price: 2300,
    gsm: 340,
    stock: { ...fullStock },
    badge: "RUNWAY",
    drop: 5,
    fit: "Tailored",
    fitNote: "Double front pleat / crisp center crease",
    description: "Fluid espresso wool-blend tailored trousers designed to elevate boxy hoodies.",
    swatchGroup: "tailored-trousers",
    featuredInGrid: true,
  },
  {
    id: "micro-pleated-skirt",
    name: "Micro Pleated Skirt",
    shortName: "Optic White Pleated Skirt",
    category: "Bottoms & Denim",
    color: "Optic White",
    colorCode: "#f6f5f0",
    image: localImg("/cutouts/grid-white-skirt.png"),
    railImage: localImg("/cutouts/grid-white-skirt.png"),
    modelImage: localImg("/images2/Woman_turning_on_coastal_cliff_686cba08.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 1650,
    gsm: 260,
    stock: { ...cropStock },
    badge: "COASTAL",
    drop: 5,
    fit: "Cropped",
    fitNote: "Knife-pleated mini / built-in lining",
    description: "Sunlit optic-white micro pleated skirt seen in our coastal cliff campaign with the Sage Boxy Hoodie.",
    swatchGroup: "pleated-skirt",
    womenswear: true,
    featuredInGrid: true,
  },

  // --- FULL SLEEVES STREET TEE — NPR 750 ---
  {
    id: "charcoal-full-tee",
    name: "Full Sleeves Street Tee",
    shortName: "Charcoal Street Tee",
    category: "Full Sleeves Tees",
    color: "Charcoal",
    colorCode: "#343439",
    image: localImg("/cutouts/grid-charcoal-tee.png"),
    railImage: localImg("/cutouts/grid-charcoal-tee.png"),
    modelImage: localImg("/images/Male_model_wearing_layered_outfit_fb17101f.jpg"),
    macroImage: localImg("/images/Folding_streetwear_tees_on_stone_d39644be.jpg"),
    price: 750,
    gsm: 220,
    stock: { ...fullStock },
    badge: "DROP 03",
    drop: 3,
    fit: "Relaxed",
    fitNote: "220 GSM combed cotton / thick mock-rib neck",
    description: "Heavyweight daily street tee cut relaxed through the chest and sleeve.",
    swatchGroup: "full-sleeve-tee",
    featuredInGrid: true,
  },
  {
    id: "berry-baby-tee",
    name: "Full Sleeves Street Tee",
    shortName: "Berry Ribbed Baby Tee",
    category: "Full Sleeves Tees",
    color: "Berry Maroon",
    colorCode: "#7b263b",
    image: localImg("/images/Berry_maroon_ribbed_baby_tee_9a80fa2a.jpg"),
    railImage: localImg("/images/Black_baby_tee_on_hanger_83296330.jpg"),
    modelImage: localImg("/images2/Woman_taking_mirror_photo_4d8f668d.jpg"),
    macroImage: localImg("/images/Folding_streetwear_tees_on_stone_d39644be.jpg"),
    price: 750,
    gsm: 220,
    stock: { ...cropStock },
    badge: "WOMENS",
    drop: 5,
    fit: "Fitted",
    fitNote: "2x2 recovery rib / snug waist",
    description: "Deep berry ribbed street tee engineered for high-contrast layering.",
    swatchGroup: "full-sleeve-tee",
    womenswear: true,
  },

  // --- ATELIER / CAPSULE PIECES (MATCHING GENERATED WHITE-HANGER ASSETS) ---
  {
    id: "leather-moto-jacket",
    name: "Cropped Leather-Trim Moto Jacket",
    shortName: "Black Leather Moto Bomber",
    category: "Atelier Outerwear",
    color: "Obsidian Leather",
    colorCode: "#121214",
    image: localImg("/cutouts/rail-leather-moto-front.png"),
    railImage: localImg("/cutouts/rail-leather-moto-angled.png"),
    modelImage: localImg("/images2/Woman_wearing_leather_jacket_posing_e5a9ecb3.jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 5800,
    compareAt: 6900,
    gsm: 520,
    stock: { ...lowStock },
    badge: "ATELIER",
    drop: 5,
    fit: "Cropped",
    fitNote: "Supple matte grain / brushed chrome zips",
    description: "Sculpted cropped leather moto bomber engineered with wide sleeves and crisp collar snap.",
    swatchGroup: "moto-jacket",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "shearling-bomber",
    name: "Ivory Shearling-Trim Bomber",
    shortName: "Ivory Shearling Bomber",
    category: "Atelier Outerwear",
    color: "Ivory Cream",
    colorCode: "#eae3d5",
    image: localImg("/cutouts/rail-shearling-front.png"),
    railImage: localImg("/cutouts/rail-shearling-angled.png"),
    modelImage: localImg("/images/Female_model_wearing_bomber_jacket_1736a376.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_texture_and_zipper_85eee5bb.jpg"),
    price: 5400,
    compareAt: 6400,
    gsm: 500,
    stock: { ...lowStock },
    badge: "LIMITED",
    drop: 5,
    fit: "Boxy",
    fitNote: "Plush shearling collar / matte metal zip",
    description: "Winter capsule ivory bomber framed with tonal shearling trim and structured boxy shoulders.",
    swatchGroup: "shearling-bomber",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "cable-knit-cardigan",
    name: "Multicolor Cable-Knit Cardigan",
    shortName: "Artisan Cable-Knit Cardigan",
    category: "Atelier Outerwear",
    color: "Studio Multi",
    colorCode: "#9c846f",
    image: localImg("/cutouts/grid-cardigan.png"),
    railImage: localImg("/cutouts/grid-cardigan.png"),
    modelImage: localImg("/images (8).jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 3600,
    gsm: 460,
    stock: { ...fullStock },
    badge: "HAND-KNIT",
    drop: 5,
    fit: "Relaxed",
    fitNote: "Chunky sculptural cable knit / horn buttons",
    description: "Textured studio cable-knit cardigan balancing cozy mountain craft with modern runway cut.",
    swatchGroup: "knit-cardigan",
    womenswear: true,
    featuredInGrid: true,
  },
  {
    id: "camel-wool-overcoat",
    name: "Camel Structured Wool Overcoat",
    shortName: "Camel Wool Overcoat",
    category: "Atelier Outerwear",
    color: "Camel",
    colorCode: "#b48a60",
    image: localImg("/cutouts/rail-camel-coat-front.png"),
    railImage: localImg("/cutouts/rail-camel-coat-angled.png"),
    modelImage: localImg("/images2/Female_model_in_runway_pose_36dd82d0.jpg"),
    macroImage: localImg("/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg"),
    price: 6800,
    gsm: 540,
    stock: { ...lowStock },
    badge: "RUNWAY",
    drop: 5,
    fit: "Tailored",
    fitNote: "Longline peak lapel / brushed wool blend",
    description: "Full-length runway overcoat designed to layer effortlessly over 420 GSM hoodies.",
    swatchGroup: "wool-overcoat",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "blazer-mini-dress",
    name: "Double-Breasted Blazer Mini Dress",
    shortName: "Black Wool Blazer Dress",
    category: "Atelier Dresses & Tops",
    color: "Noir Black",
    colorCode: "#111114",
    image: localImg("/cutouts/grid-blazer-dress.png"),
    railImage: localImg("/cutouts/grid-black-blazer.png"),
    modelImage: localImg("/images (12).jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 4200,
    gsm: 340,
    stock: { ...cropStock },
    badge: "AFTER-HOURS",
    drop: 5,
    fit: "Tailored",
    fitNote: "Sharp padded shoulder / cinched tailored waist",
    description: "Architectural double-breasted wool blazer mini dress built for evening flash.",
    swatchGroup: "blazer-dress",
    womenswear: true,
    featuredInGrid: true,
  },
  {
    id: "blush-halter-dress",
    name: "Burgundy Evening Halter Dress",
    shortName: "Burgundy Halter Mini Dress",
    category: "Atelier Dresses & Tops",
    color: "Burgundy",
    colorCode: "#6e2135",
    image: localImg("/cutouts/grid-burgundy-dress.png"),
    railImage: localImg("/cutouts/grid-burgundy-dress.png"),
    modelImage: localImg("/images (11).jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 3900,
    gsm: 220,
    stock: { ...lowStock },
    badge: "LIMITED",
    drop: 5,
    fit: "Fitted",
    fitNote: "Open back halter tie / luminous finish",
    description: "Luminous evening halter dress balancing sensual delicacy with sculptural minimalism.",
    swatchGroup: "halter-dress",
    womenswear: true,
    featuredInGrid: true,
  },
  {
    id: "satin-halter-top",
    name: "Satin Halter Top",
    shortName: "Blush Satin Halter Top",
    category: "Atelier Dresses & Tops",
    color: "Blush Satin",
    colorCode: "#ecc8cf",
    image: localImg("/cutouts/grid-satin-halter.png"),
    railImage: localImg("/cutouts/grid-satin-halter.png"),
    modelImage: localImg("/images2/Woman_posing_in_studio_dress_42b1780b.jpg"),
    macroImage: localImg("/images2/Satin_evening_top_hanging_on_a3066a9f.jpg"),
    price: 1950,
    gsm: 180,
    stock: { ...cropStock },
    badge: "NEW",
    drop: 5,
    fit: "Fitted",
    fitNote: "Liquid bias-cut satin / scarf tie neck",
    description: "Liquid blush satin halter designed to contrast sharply against wide-leg utility cargo denim.",
    swatchGroup: "satin-halter",
    womenswear: true,
    featuredInGrid: true,
  },
  {
    id: "off-shoulder-knit",
    name: "Off-Shoulder Ribbed Knit",
    shortName: "Heather Grey Rib Knit",
    category: "Atelier Dresses & Tops",
    color: "Heather Grey",
    colorCode: "#9c9d9f",
    image: localImg("/images2/Grey_knit_top_on_hanger_2c00ac6e.jpg"),
    railImage: localImg("/images/Ribbed_cotton_baby_tee_hanging_1e44894b.jpg"),
    modelImage: localImg("/images2/Model_wearing_sweater_and_jeans_cc4d7bee.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 2150,
    gsm: 310,
    stock: { ...cropStock },
    badge: "WOMENS",
    drop: 5,
    fit: "Fitted",
    fitNote: "Fold-over boat neck / soft combed yarn",
    description: "Sculpted off-shoulder ribbed knit with elongated sleeves and soft brushed hand.",
    swatchGroup: "ribbed-knit",
    womenswear: true,
  },
  {
    id: "suede-moto-jacket",
    name: "Chocolate Suede Moto Jacket",
    shortName: "Chocolate Suede Moto",
    category: "Atelier Outerwear",
    color: "Chocolate Suede",
    colorCode: "#5a3c2c",
    image: localImg("/cutouts/rail-suede-moto-front.png"),
    railImage: localImg("/cutouts/rail-suede-moto-angled.png"),
    modelImage: localImg("/images2/Male_model_posing_in_jacket_28c8b945.jpg"),
    macroImage: localImg("/images/Hand_sliding_into_hoodie_pocket_06b10d4d.jpg"),
    price: 5600,
    gsm: 480,
    stock: { ...lowStock },
    badge: "ATELIER",
    drop: 5,
    fit: "Boxy",
    fitNote: "Velvet matte suede / boxy cropped waist",
    description: "Supple chocolate suede outer layer with crisp snap collar and antique silver hardware.",
    swatchGroup: "suede-moto",
    onChromeRail: true,
    featuredInGrid: true,
  },
  {
    id: "workwear-zip-jacket",
    name: "Canvas Workwear Zip Jacket",
    shortName: "Sand Canvas Workwear",
    category: "Atelier Outerwear",
    color: "Warm Sand",
    colorCode: "#c8b99e",
    image: localImg("/cutouts/grid-workwear-sand.png"),
    railImage: localImg("/cutouts/grid-workwear-charcoal.png"),
    modelImage: localImg("/images/Male_model_wearing_workwear_jacket_8373a92f.jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 3800,
    gsm: 440,
    stock: { ...fullStock },
    badge: "UNISEX",
    drop: 4,
    fit: "Boxy",
    fitNote: "Heavy duck canvas / structured collar",
    description: "Structured Kathmandu utility workwear jacket cut boxy to layer over heavy fleece.",
    swatchGroup: "workwear-jacket",
    featuredInGrid: true,
  },
  {
    id: "sky-silk-overshirt",
    name: "Sky-Blue Silk Overshirt",
    shortName: "Sky-Blue Silk Overshirt",
    category: "Atelier Dresses & Tops",
    color: "Sky Blue",
    colorCode: "#a8cde2",
    image: localImg("/cutouts/grid-sky-overshirt.png"),
    railImage: localImg("/cutouts/grid-sky-overshirt.png"),
    modelImage: localImg("/images2/Woman_on_balcony_smiling_dcfa8540.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_folds_and_zipper_ef72c71f.jpg"),
    price: 2950,
    gsm: 180,
    stock: { ...fullStock },
    badge: "COASTAL",
    drop: 5,
    fit: "Relaxed",
    fitNote: "Fluid silk-blend drape / pearlized buttons",
    description: "Airy sunlit sky-blue overshirt cut for coastal evenings and open layering over white tees.",
    swatchGroup: "silk-overshirt",
    featuredInGrid: true,
  },
  {
    id: "blush-suiting-vest",
    name: "Blush Structured Suiting Vest",
    shortName: "Blush Suiting Vest",
    category: "Atelier Dresses & Tops",
    color: "Blush Rose",
    colorCode: "#e4c2c8",
    image: localImg("/images2/Blush-pink_structured_suiting_vest_0aea1ee4.jpg"),
    railImage: localImg("/images2/Blush-pink_structured_suiting_vest_0aea1ee4.jpg"),
    modelImage: localImg("/images2/Woman_standing_in_luxury_lobby_f3bca69d.jpg"),
    macroImage: localImg("/images2/Cotton_fleece_texture_and_zipper_85eee5bb.jpg"),
    price: 2650,
    gsm: 290,
    stock: { ...cropStock },
    badge: "TAILORED",
    drop: 5,
    fit: "Tailored",
    fitNote: "Sculpted hourglass darts / tonal buttons",
    description: "Sharp minimalist suiting vest in powder blush—equally crisp solo or layered over denim.",
    swatchGroup: "suiting-vest",
    womenswear: true,
  },
  {
    id: "atelier-trench-vest",
    name: "Sleeveless Studio Trench Vest",
    shortName: "Architectural Trench Vest",
    category: "Atelier Outerwear",
    color: "Stone Khaki",
    colorCode: "#c4b6a1",
    image: localImg("/cutouts/grid-trench-vest.png"),
    railImage: localImg("/cutouts/grid-trench-vest.png"),
    modelImage: localImg("/images2/Woman_in_charcoal_trench_coat_23d1f6e8.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 4100,
    gsm: 360,
    stock: { ...fullStock },
    badge: "ATELIER",
    drop: 5,
    fit: "Tailored",
    fitNote: "Belted storm flap / crisp gabardine cotton",
    description: "Longline sleeveless trench layer built to frame heavyweight hoodies and fitted knits.",
    swatchGroup: "trench-vest",
    featuredInGrid: true,
  },
  {
    id: "studio-puffer-jacket",
    name: "Heavyweight Studio Down Puffer",
    shortName: "Espresso Gloss Puffer",
    category: "Atelier Outerwear",
    color: "Espresso Gloss",
    colorCode: "#483024",
    image: localImg("/cutouts/grid-puffer-brown.png"),
    railImage: localImg("/cutouts/grid-puffer-brown.png"),
    modelImage: localImg("/images2/Woman_wearing_sunglasses_and_jacket_c486215d.jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 5200,
    compareAt: 6200,
    gsm: 560,
    stock: { ...lowStock },
    badge: "WINTER",
    drop: 4,
    fit: "Boxy",
    fitNote: "High funnel collar / cropped baffled fill",
    description: "Himalayan-cold ready baffled puffer engineered with a sharp cropped waist and glossy shell.",
    swatchGroup: "studio-puffer",
    featuredInGrid: true,
  },
  {
    id: "magenta-utility-overshirt",
    name: "Magenta Utility Overshirt",
    shortName: "Magenta Utility Shirt",
    category: "Atelier Outerwear",
    color: "Rani Magenta",
    colorCode: "#b02660",
    image: localImg("/images2/Magenta_utility_overshirt_hangin…_11433bca.jpg"),
    railImage: localImg("/images2/Magenta_utility_overshirt_hangin…_11433bca.jpg"),
    modelImage: localImg("/images2/Woman_posing_in_pink_dress_2d883b63.jpg"),
    macroImage: localImg("/images/Embroidered_hoodie_fabric_close-up_0b4839cb.jpg"),
    price: 2850,
    gsm: 310,
    stock: { ...fullStock },
    badge: "STATEMENT",
    drop: 5,
    fit: "Boxy",
    fitNote: "Twin chest utility pockets / matte snap placket",
    description: "High-voltage magenta cotton twill overshirt designed to command neutral outfits.",
    swatchGroup: "utility-overshirt",
  },
  {
    id: "studio-bomber-edition",
    name: "Structured Studio Flight Bomber",
    shortName: "Washed Workwear Bomber",
    category: "Atelier Outerwear",
    color: "Slate Charcoal",
    colorCode: "#2f3138",
    image: localImg("/cutouts/grid-workwear-charcoal.png"),
    railImage: localImg("/cutouts/grid-workwear-charcoal.png"),
    modelImage: localImg("/images2/Boy_and_girl_adjusting_jacket_e02b8bc9.jpg"),
    macroImage: localImg("/images/Close-up_zipper_on_cotton_fleece_56b419a0.jpg"),
    price: 4600,
    gsm: 460,
    stock: { ...fullStock },
    badge: "UNISEX",
    drop: 5,
    fit: "Boxy",
    fitNote: "Dropped flight shoulder / vintage washed twill",
    description: "Clean-line studio flight bomber built with matte washed cotton sheen and brushed chrome zipper.",
    swatchGroup: "flight-bomber",
    featuredInGrid: true,
  },
  {
    id: "straight-studio-denim",
    name: "Washed Straight Studio Denim",
    shortName: "Straight Studio Denim",
    category: "Bottoms & Denim",
    color: "Vintage Blue",
    colorCode: "#58718d",
    image: localImg("/images2/Denim_jeans_hanging_on_hanger_1755a51a.jpg"),
    railImage: localImg("/images2/Denim_jeans_hanging_on_hanger_1755a51a.jpg"),
    modelImage: localImg("/images2/Woman_posing_beside_vintage_car_850f6ef9.jpg"),
    macroImage: localImg("/images2/Denim_jeans_with_wallet_chains_f8472cbb.jpg"),
    price: 2550,
    gsm: 400,
    stock: { ...fullStock },
    badge: "ESSENTIAL",
    drop: 4,
    fit: "Wide-Leg",
    fitNote: "Mid-to-high rise / relaxed straight leg",
    description: "Sun-washed vintage blue denim cut straight through the thigh with a clean break over sneakers.",
    swatchGroup: "studio-denim",
  },
  {
    id: "studio-lounge-set",
    name: "Coordinated Fleece Lounge Set",
    shortName: "Matching Studio Set",
    category: "Atelier Outerwear",
    color: "Warm Taupe",
    colorCode: "#b4a799",
    image: localImg("/images/Lounge_set_product_photograph_639275ee.jpg"),
    railImage: localImg("/images/Cargo_pants_hanging_on_hanger_bf3b00b3.jpg"),
    modelImage: localImg("/images2/Young_women_lying_in_hoodies_f6074d9f.jpg"),
    macroImage: localImg("/images/Heavyweight_cotton_fleece_fabric…_7b5540a1.jpg"),
    price: 3900,
    gsm: 380,
    stock: { ...fullStock },
    badge: "2-PC SET",
    drop: 5,
    fit: "Relaxed",
    fitNote: "Matching dye-lot hoodie & wide sweatpants",
    description: "Coordinated heavyweight fleece top and bottom cut from the same brushed batch.",
    swatchGroup: "lounge-set",
    womenswear: true,
  },

  // --- FLOATING FOOTWEAR & ACCESSORIES (ORBIT VIEWER — TRUE TRANSPARENT PNGs) ---
  {
    id: "sculpted-runner-sneaker",
    name: "LAYMON Sculpted Suede Runner",
    shortName: "Taupe Suede Runner",
    category: "Accessories & Footwear",
    color: "Warm Taupe",
    colorCode: "#aba195",
    image: localImg("/cutouts/acc-runner-sneaker.png"),
    railImage: localImg("/cutouts/acc-runner-sneaker.png"),
    modelImage: localImg("/images2/Models_striding_across_concrete_…_3612746c.jpg"),
    macroImage: localImg("/images2/Chunky_sneaker_floating_in_studio_c99b7526.jpg"),
    price: 6200,
    gsm: 0,
    stock: { ...fullStock },
    badge: "FOOTWEAR",
    drop: 5,
    fit: "One Size",
    fitNote: "Italian suede panels / sculpted chunky sole",
    description: "Architectural layered suede & leather runner built to carry wide-leg sweatpants cleanly.",
    swatchGroup: "orbit-footwear",
  },
  {
    id: "obsidian-street-sneaker",
    name: "LAYMON Obsidian Low Sneaker",
    shortName: "Studio Street Sneaker",
    category: "Accessories & Footwear",
    color: "Optic / Crimson",
    colorCode: "#7b7b82",
    image: localImg("/cutouts/acc-obsidian-sneaker.png"),
    railImage: localImg("/cutouts/acc-obsidian-sneaker.png"),
    modelImage: localImg("/images/Model_walking_in_streetwear_7e656c6b.jpg"),
    macroImage: localImg("/images2/Luxury_streetwear_sneaker_floating_ff256a74.jpg"),
    price: 5900,
    gsm: 0,
    stock: { ...fullStock },
    badge: "NEW",
    drop: 5,
    fit: "One Size",
    fitNote: "Cushioned technical midsole / clean low collar",
    description: "Minimalist luxury street sneaker proportioned for stacked wide denim and fleece.",
    swatchGroup: "orbit-footwear",
  },
  {
    id: "shield-sunglasses",
    name: "Chrome Shield Sunglasses",
    shortName: "Silver Shield Shades",
    category: "Accessories & Footwear",
    color: "Brushed Silver",
    colorCode: "#c9ced6",
    image: localImg("/cutouts/acc-shield-sunglasses.png"),
    railImage: localImg("/cutouts/acc-shield-sunglasses.png"),
    modelImage: localImg("/images2/Man_adjusting_sunglasses_outdoors_11c4aa6d.jpg"),
    macroImage: localImg("/images2/Lookbook_and_sunglasses_on_surface_ccf2eacd.jpg"),
    price: 1950,
    gsm: 0,
    stock: { ...oneSizeStock },
    badge: "OBJECT",
    drop: 5,
    fit: "One Size",
    fitNote: "UV400 wraparound visor / polished chrome temple",
    description: "Futuristic wrap-shield eyewear with subtle metallic sheen for bright daylight campaigns.",
    swatchGroup: "orbit-shades",
  },
  {
    id: "cylindrical-mini-bag",
    name: "Cylindrical Studio Mini Bag",
    shortName: "Cylindrical Mini Bag",
    category: "Accessories & Footwear",
    color: "Ivory / Glacier",
    colorCode: "#c9d6df",
    image: localImg("/cutouts/acc-mini-bag.png"),
    railImage: localImg("/cutouts/acc-mini-bag.png"),
    modelImage: localImg("/images (13).webp"),
    macroImage: localImg("/images2/Cylindrical_luxury_mini_shoulder…_e0dca225.jpg"),
    price: 3400,
    gsm: 0,
    stock: { ...oneSizeStock },
    badge: "ATELIER",
    drop: 5,
    fit: "One Size",
    fitNote: "Structured barrel silhouette / polished chain strap",
    description: "Compact cylindrical shoulder bag sized for essentials, film camera, and gloss.",
    swatchGroup: "orbit-bag",
    womenswear: true,
  },
  {
    id: "knit-beanie",
    name: "Heavy Rib Knit Beanie",
    shortName: "Obsidian Knit Beanie",
    category: "Accessories & Footwear",
    color: "Onyx Black",
    colorCode: "#151518",
    image: localImg("/cutouts/acc-knit-beanie.png"),
    railImage: localImg("/cutouts/acc-knit-beanie.png"),
    modelImage: localImg("/images/Young_man_wearing_sunglasses_e54c8765.jpg"),
    macroImage: localImg("/images2/Black_knit_beanie_on_backdrop_ac97487f.jpg"),
    price: 650,
    gsm: 180,
    stock: { ...oneSizeStock },
    badge: "ESSENTIAL",
    drop: 4,
    fit: "One Size",
    fitNote: "Short fisherman turn-up / dense thermal rib",
    description: "Tightly spun thermal cotton-blend beanie finished with a tonal LAYMON tab.",
    swatchGroup: "orbit-beanie",
  },
  {
    id: "leather-utility-belt",
    name: "Hardware Leather Utility Belt",
    shortName: "Leather Utility Belt",
    category: "Accessories & Footwear",
    color: "Obsidian / Steel",
    colorCode: "#1d1d21",
    image: localImg("/cutouts/acc-leather-belt.png"),
    railImage: localImg("/cutouts/acc-leather-belt.png"),
    modelImage: localImg("/images2/Denim_jeans_and_white_belt_a5005646.jpg"),
    macroImage: localImg("/images2/Leather_utility_belt_on_backdrop_cf1a2098.jpg"),
    price: 1450,
    gsm: 0,
    stock: { ...oneSizeStock },
    badge: "HARDWARE",
    drop: 5,
    fit: "One Size",
    fitNote: "Brushed steel double buckle / full-grain strap",
    description: "Weighted architectural utility belt built to cinch wide trousers and cargo denim.",
    swatchGroup: "orbit-belt",
  },
];

// ============================================================================
// THE "333" DAILY-WEAR COTTON TEE — 16+ SHADES (NPR 333)
// ============================================================================
export type SpectrumShade = {
  id: string;
  color: string;
  hex: string;
  accentText: string;
  vibeNote: string;
};

export const spectrum333: SpectrumShade[] = [
  { id: "tee333-optic-white", color: "Optic White", hex: "#f8f8f5", accentText: "#111111", vibeNote: "Pure studio gallery white" },
  { id: "tee333-cream", color: "Cream", hex: "#efe7d6", accentText: "#111111", vibeNote: "Warm sunlit ivory" },
  { id: "tee333-butter-yellow", color: "Butter Yellow", hex: "#f2df8d", accentText: "#111111", vibeNote: "Soft coastal pastel" },
  { id: "tee333-blush-pink", color: "Blush Pink", hex: "#f4c2ce", accentText: "#111111", vibeNote: "Seoul cafe staple" },
  { id: "tee333-baby-blue", color: "Baby Blue", hex: "#b8dcf2", accentText: "#111111", vibeNote: "Clean daylight sky" },
  { id: "tee333-sky-blue", color: "Sky Blue", hex: "#7ec4e8", accentText: "#111111", vibeNote: "Mediterranean horizon" },
  { id: "tee333-sage-green", color: "Sage Green", hex: "#98ac97", accentText: "#111111", vibeNote: "Mineral botanical tone" },
  { id: "tee333-warm-sand", color: "Warm Sand", hex: "#d6c5ad", accentText: "#111111", vibeNote: "Neutral uniform stone" },
  { id: "tee333-lavender", color: "Lavender", hex: "#c3b2e3", accentText: "#111111", vibeNote: "Twilight pastel wash" },
  { id: "tee333-dusty-rose", color: "Dusty Rose", hex: "#cc8f99", accentText: "#ffffff", vibeNote: "Signature LAYMON rose" },
  { id: "tee333-rani-pink", color: "Rani Pink", hex: "#d62976", accentText: "#ffffff", vibeNote: "Kathmandu neon flash" },
  { id: "tee333-maroon", color: "Maroon", hex: "#6b1f2e", accentText: "#ffffff", vibeNote: "After-hours velvet" },
  { id: "tee333-dark-purple", color: "Dark Purple", hex: "#3d2352", accentText: "#ffffff", vibeNote: "Midnight studio pigment" },
  { id: "tee333-leaf-green", color: "Leaf Green", hex: "#2f6f46", accentText: "#ffffff", vibeNote: "Fresh valley green" },
  { id: "tee333-espresso", color: "Espresso", hex: "#4d352a", accentText: "#ffffff", vibeNote: "Roasted coffee earth" },
  { id: "tee333-charcoal", color: "Charcoal", hex: "#2b2b30", accentText: "#ffffff", vibeNote: "Obsidian daily anchor" },
];

// Append all 16 shades of the 333 Tee into `products` so bag/checkout/search work natively
spectrum333.forEach((shade, idx) => {
  products.push({
    id: shade.id,
    name: `The "333" Daily-Wear Cotton Tee`,
    shortName: `333 Tee — ${shade.color}`,
    category: "333 Tees",
    color: shade.color,
    colorCode: shade.hex,
    image: localImg("/images2/Folded_cotton_tees_rainbow_arran…_7bda468c.jpg"),
    railImage: localImg("/images2/Cotton_t-shirts_arranged_in_diag…_feeb0191.jpg"),
    modelImage: localImg("/images2/Young_adults_relaxing_on_lawn_86e6bd51.jpg"),
    macroImage: localImg("/images/Folding_streetwear_tees_on_stone_d39644be.jpg"),
    price: 333,
    gsm: 190,
    stock: { ...fullStock },
    badge: "333 PRISM",
    drop: 3,
    fit: "Relaxed",
    fitNote: "190 GSM breathable Nepali combed cotton",
    description: `LAYMON's iconic NPR 333 daily-wear tee in ${shade.color}. ${shade.vibeNote}.`,
    swatchGroup: "spectrum-333",
    featuredInGrid: idx === 0,
  });
});

export const prismShowcaseImages = {
  rainbow: localImg("/images2/Folded_cotton_tees_rainbow_arran…_7bda468c.jpg"),
  diagonal: localImg("/images2/Cotton_t-shirts_arranged_in_diag…_feeb0191.jpg"),
};

// ============================================================================
// 2. HERO DUALITY CAMPAIGN SLIDES (3 DRAMATIC EDITORIAL SLIDES + NEW DROP STRIP)
// ============================================================================
export type HeroSlide = {
  id: string;
  index: string;
  eyebrow: string;
  headline: string;
  subline: string;
  caption: string;
  layout: "full" | "split" | "triptych" | "portrait";
  image: string;
  secondaryImage?: string;
  thirdImage?: string;
  objectPosition: string;
  zoom?: number;
  ctaLabel: string;
  targetCategory: string;
};

export type HeroCampaignBlade = {
  id: string;
  num: string;
  label: string;
  eyebrow: string;
  title: string;
  garment: string;
  timeStamp: string;
  image: string;
  objectPosition: string;
  targetSection: string;
  targetCategory: string;
};

export const heroCampaignBlades: HeroCampaignBlade[] = [
  {
    id: "blade-pool",
    num: "01",
    label: "POOL",
    eyebrow: "MIDNIGHT INFINITY",
    title: "Silk & Skyline",
    garment: "Open-Back Metallic Halter · Wide Satin Trouser",
    timeStamp: "23:48 KTM",
    image: localImg("/images2/Woman_standing_by_rooftop_pool_9e76ab34.jpg"),
    objectPosition: "50% 20%",
    targetSection: "shop-grid",
    targetCategory: "Womenswear",
  },
  {
    id: "blade-corset",
    num: "02",
    label: "CORSET",
    eyebrow: "MONOCHROME STUDY",
    title: "After Dark",
    garment: "Sculpted Bustier · Dropped Wool Overcoat",
    timeStamp: "00:36 KTM",
    image: localImg("/images2/Woman_tossing_hair_in_coat_cd16651d.jpg"),
    objectPosition: "52% 18%",
    targetSection: "shop-grid",
    targetCategory: "Atelier",
  },
  {
    id: "blade-velvet",
    num: "03",
    label: "VELVET",
    eyebrow: "OXBLOOD LOUNGE",
    title: "Worn Close",
    garment: "Off-Shoulder Rib Knit · Leather Boot Edit",
    timeStamp: "01:42 KTM",
    image: localImg("/images2/Woman_sitting_in_velvet_armchair_f6d83297.jpg"),
    objectPosition: "50% 18%",
    targetSection: "shop-grid",
    targetCategory: "Womenswear",
  },
  {
    id: "blade-flash",
    num: "04",
    label: "FLASH",
    eyebrow: "DIRECT 35MM",
    title: "Backseat Heat",
    garment: "Sheer Shimmer Mesh · Micro Shield Frame",
    timeStamp: "02:14 KTM",
    image: localImg("/images2/Woman_turning_head_in_car_b804508a.jpg"),
    objectPosition: "46% 28%",
    targetSection: "rack",
    targetCategory: "Crops & Zippers",
  },
  {
    id: "blade-spotlight",
    num: "05",
    label: "BEAM",
    eyebrow: "CONCRETE STAGE",
    title: "Final Exit",
    garment: "Mini Knit Dress · Belted Charcoal Trench",
    timeStamp: "03:05 KTM",
    image: localImg("/images2/Woman_in_charcoal_trench_coat_23d1f6e8.jpg"),
    objectPosition: "52% 18%",
    targetSection: "runway",
    targetCategory: "Atelier",
  },
];

// ============================================================================
// 2B. 20 BRIGHT LIGHT-THEME / WHITE-STUDIO & ROOT EDITORIAL HERO SLIDES
//     Excludes images (5).jpg and images (7).jpg per explicit user direction.
// ============================================================================
export const heroSlides: HeroSlide[] = [
  {
    id: "slide-01",
    index: "01 / STUDIO",
    eyebrow: "DROP 04 — MADE IN NEPAL",
    headline: "WORN CLOSE.",
    subline: "WHITE CYCLORAMA EDITION",
    caption: "Two-piece asymmetric charcoal studio duo on pure white seamless.",
    layout: "full",
    image: localImg("/images2/Woman_posing_in_fashion_clothing_c9fef78d.jpg"),
    objectPosition: "50% 18%",
    ctaLabel: "SHOP DROP 04",
    targetCategory: "All",
  },
  {
    id: "slide-02",
    index: "02 / WHITE DOOR",
    eyebrow: "TAILORED ATELIER • 2026",
    headline: "BLAZER MINI.",
    subline: "SHARP SHOULDERS. CLEAN LIGHT.",
    caption: "Double-breasted wool blazer mini dress framed in sunlit white architecture.",
    layout: "portrait",
    image: localImg("/images2/Woman_posing_near_white_doorframe_7645ab62.jpg"),
    secondaryImage: localImg("/images2/Woman_reclining_on_hotel_floor_5881c862.jpg"),
    thirdImage: localImg("/images2/Woman_posing_in_hotel_bathroom_26fad800.jpg"),
    objectPosition: "50% 14%",
    ctaLabel: "SHOP ATELIER",
    targetCategory: "Atelier",
  },
  {
    id: "slide-03",
    index: "03 / NOIR WHITE",
    eyebrow: "STUDIO ARCHIVE • ROOT EDIT",
    headline: "PURE FORM.",
    subline: "MINIMAL. UNAPOLOGETIC.",
    caption: "Sculpted black wool tailoring photographed against bright white studio light.",
    layout: "portrait",
    image: localImg("/images (12).jpg"),
    secondaryImage: localImg("/images2/Model_wearing_black_clothing_f776e932.jpg"),
    objectPosition: "50% 12%",
    ctaLabel: "SHOP DRESSES",
    targetCategory: "Womenswear",
  },
  {
    id: "slide-04",
    index: "04 / TWEED",
    eyebrow: "LIGHT STUDIO • PARIS EDIT",
    headline: "SOFT POWER.",
    subline: "BLUSH TWEED & CHAIN HARDWARE",
    caption: "High-key studio blush knit paired with structured black leather hardware.",
    layout: "portrait",
    image: localImg("/images (13).webp"),
    secondaryImage: localImg("/images2/Woman_holding_glass_in_cabana_8ba5a05a.jpg"),
    objectPosition: "50% 16%",
    ctaLabel: "EXPLORE LOOKS",
    targetCategory: "Womenswear",
  },
  {
    id: "slide-05",
    index: "05 / LEAP",
    eyebrow: "WEIGHTLESS FLEECE • 380 GSM",
    headline: "OFF THE FLOOR.",
    subline: "CHERRY ZIP & SKY CARGO",
    caption: "Double-zip cropped winter fleece caught mid-motion on bright cyclorama.",
    layout: "portrait",
    image: localImg("/images2/Woman_jumping_in_studio_clothing_02a7a1c9.jpg"),
    secondaryImage: localImg("/images2/Woman_wearing_red_streetwear_outfit_f9d37740.jpg"),
    objectPosition: "50% 14%",
    ctaLabel: "SHOP CROPS",
    targetCategory: "Crops & Zippers",
  },
  {
    id: "slide-06",
    index: "06 / ARCHITECT",
    eyebrow: "GALLERY DAYLIGHT • ESTD 2083/26",
    headline: "IN SILENCE.",
    subline: "SUNBEAM & IVORY TROUSERS",
    caption: "Sharp daylight geometry paired with wide-leg cream studio trousers.",
    layout: "portrait",
    image: localImg("/images2/Woman_posing_in_architectural_st…_ec03c6c5.jpg"),
    secondaryImage: localImg("/images2/Model_posing_in_studio_runway_acc32ca9.jpg"),
    objectPosition: "50% 18%",
    ctaLabel: "SHOP BOTTOMS",
    targetCategory: "Bottoms",
  },
  {
    id: "slide-07",
    index: "07 / HOODIE",
    eyebrow: "420 GSM FLEECE • DROP 04",
    headline: "SINCERELY.",
    subline: "MINERAL SAGE & EMBROIDERY",
    caption: "Heavyweight brushed winter fleece in washed mineral sage.",
    layout: "portrait",
    image: localImg("/images (6).jpg"),
    secondaryImage: localImg("/images2/Model_posing_in_linen_vest_99b033ed.jpg"),
    objectPosition: "50% 15%",
    ctaLabel: "SHOP HOODIES",
    targetCategory: "Boxy Hoodies",
  },
  {
    id: "slide-08",
    index: "08 / CREAM",
    eyebrow: "DAYLIGHT PASTEL • DROP 04",
    headline: "SUNLIT FLEECE.",
    subline: "BUTTER CREAM & SKY BLUE",
    caption: "Heavyweight hood structure photographed directly against open daylight sky.",
    layout: "portrait",
    image: localImg("/images2/Woman_adjusting_butter-cream_hoodie_85e001b0.jpg"),
    secondaryImage: localImg("/images2/Man_posing_in_studio_0a4295af.jpg"),
    objectPosition: "50% 16%",
    ctaLabel: "SHOP DROP 04",
    targetCategory: "Boxy Hoodies",
  },
  {
    id: "slide-09",
    index: "09 / BLUSH",
    eyebrow: "AFTER-HOURS LIGHT",
    headline: "LUMINOUS.",
    subline: "SCULPTED HALTER SILHOUETTE",
    caption: "Warm rose studio light accentuating soft shimmer and sharp hair lines.",
    layout: "portrait",
    image: localImg("/images (11).jpg"),
    secondaryImage: localImg("/images2/Woman_posing_in_studio_dress_42b1780b.jpg"),
    objectPosition: "50% 14%",
    ctaLabel: "SHOP WOMENS",
    targetCategory: "Womenswear",
  },
  {
    id: "slide-10",
    index: "10 / BALCONY",
    eyebrow: "PARIS DAYLIGHT • CAMPAIGN",
    headline: "OPEN AIR.",
    subline: "IVORY SATIN & VINTAGE DENIM",
    caption: "Natural morning light over iron balconies and fluid satin layering.",
    layout: "portrait",
    image: localImg("/images (4).jpg"),
    secondaryImage: localImg("/images2/Models_posing_in_modern_gallery_cc4c312a.jpg"),
    objectPosition: "50% 15%",
    ctaLabel: "VIEW LOOKBOOK",
    targetCategory: "All",
  },
  {
    id: "slide-11",
    index: "11 / LOUVRE",
    eyebrow: "GLASS & DAYLIGHT • PARIS",
    headline: "HIGH KEY.",
    subline: "EDITORIAL CAMPAIGN ARCHIVE",
    caption: "Bright architectural glass backdrop and textured statement layering.",
    layout: "portrait",
    image: localImg("/images (10).jpg"),
    secondaryImage: localImg("/images (8).jpg"),
    objectPosition: "50% 14%",
    ctaLabel: "EXPLORE ARCHIVE",
    targetCategory: "All",
  },
  {
    id: "slide-12",
    index: "12 / SCULPT",
    eyebrow: "MINIMAL STUDIO • IVORY",
    headline: "ROOM TO MOVE.",
    subline: "PURE SILHOUETTE STUDY",
    caption: "Fluid draped ivory jersey photographed cleanly against muted studio slate.",
    layout: "portrait",
    image: localImg("/images (15).jpg"),
    secondaryImage: localImg("/images2/Model_in_high_fashion_poses_603874c2.jpg"),
    thirdImage: localImg("/images2/Woman_standing_in_luxury_lobby_f3bca69d.jpg"),
    objectPosition: "50% 12%",
    ctaLabel: "SHOP NEW",
    targetCategory: "Womenswear",
  },
  {
    id: "slide-13",
    index: "13 / COAT",
    eyebrow: "WHITE STUDIO • TAILORED",
    headline: "EDGE LINE.",
    subline: "STATEMENT OUTERWEAR",
    caption: "Clean white flash silhouette with full-length structured dark wool coat.",
    layout: "portrait",
    image: localImg("/images (1).jpg"),
    secondaryImage: localImg("/images2/Woman_looking_over_shoulder_8fd97e65.jpg"),
    objectPosition: "50% 8%",
    zoom: 1.14,
    ctaLabel: "SHOP ATELIER",
    targetCategory: "Atelier",
  },
  {
    id: "slide-14",
    index: "14 / WIDE DENIM",
    eyebrow: "OFF THE CLOCK • STUDIO",
    headline: "UNBOUND.",
    subline: "WASHED INDIGO & CROP TOP",
    caption: "Relaxed wide-leg studio denim paired with a fitted monochrome crop.",
    layout: "portrait",
    image: localImg("/images (13).jpg"),
    secondaryImage: localImg("/images2/Young_woman_posing_in_studio_321d5175.jpg"),
    objectPosition: "50% 16%",
    ctaLabel: "SHOP DENIM",
    targetCategory: "Bottoms",
  },
  {
    id: "slide-15",
    index: "15 / RAW LIGHT",
    eyebrow: "STUDIO BTS • UNSCRIPTED",
    headline: "QUIET HEAT.",
    subline: "BACKSTAGE PORTRAIT SERIES",
    caption: "Unedited studio daylight against raw plaster, ivory trousers, and matte black.",
    layout: "portrait",
    image: localImg("/images (14).jpg"),
    secondaryImage: localImg("/images2/Woman_sitting_on_flight_case_0780322e.jpg"),
    objectPosition: "50% 14%",
    ctaLabel: "READ JOURNAL",
    targetCategory: "All",
  },
  {
    id: "slide-16",
    index: "16 / KNIT",
    eyebrow: "TEXTURED EDIT • 2026",
    headline: "CLOSE UP.",
    subline: "HAND-KNIT & OFF-SHOULDER",
    caption: "Statement jacquard knitwear photographed up close in gallery lighting.",
    layout: "portrait",
    image: localImg("/images (3).jpg"),
    secondaryImage: localImg("/images2/Man_leaning_against_studio_backdrop_4d17bbec.jpg"),
    objectPosition: "50% 15%",
    ctaLabel: "SHOP KNITS",
    targetCategory: "Atelier",
  },
  {
    id: "slide-17",
    index: "17 / PINK PUFFER",
    eyebrow: "STATEMENT WINTER • CAPSULE",
    headline: "BOLD SHADE.",
    subline: "ICE PUFFER & CRIMSON KNIT",
    caption: "High-voltage pink statement set layered beneath an oversized ice puffer.",
    layout: "portrait",
    image: localImg("/images (2).jpg"),
    secondaryImage: localImg("/images (9).jpg"),
    objectPosition: "50% 14%",
    zoom: 1.16,
    ctaLabel: "SHOP CAPSULE",
    targetCategory: "Womenswear",
  },
  {
    id: "slide-18",
    index: "18 / SHEER",
    eyebrow: "MORNING STUDIO • FLEECE",
    headline: "SOFT HOURS.",
    subline: "OVERSIZED ASH HOODIE",
    caption: "Natural window light spilling through sheer curtains onto washed grey fleece.",
    layout: "portrait",
    image: localImg("/images2/Woman_wearing_oversized_grey_hoodie_91a39d4a.jpg"),
    secondaryImage: localImg("/images2/Woman_adjusting_hoodie_in_studio_748ef022.jpg"),
    objectPosition: "50% 14%",
    ctaLabel: "SHOP HOODIES",
    targetCategory: "Boxy Hoodies",
  },
  {
    id: "slide-19",
    index: "19 / DUO",
    eyebrow: "UNISEX EDIT • MADE IN NEPAL",
    headline: "LAYMON®",
    subline: "BOY & GIRL STUDIO CHEMISTRY",
    caption: "Clean architectural lines cut for effortless shared wardrobes.",
    layout: "split",
    image: localImg("/images2/Boy_and_girl_standing_af02f852.jpg"),
    secondaryImage: localImg("/images2/Couple_walking_in_hotel_hallway_a5c5c299.jpg"),
    objectPosition: "50% 18%",
    ctaLabel: "SHOP NOW!",
    targetCategory: "All",
  },
  {
    id: "slide-20",
    index: "20 / COASTLINE",
    eyebrow: "SUNLIT HORIZON • COLLECTION 04",
    headline: "A DIFFERENT SHADE.",
    subline: "KATHMANDU TO GLOBAL",
    caption: "Sun-washed sage fleece & crisp pleated movement by open water.",
    layout: "full",
    image: localImg("/images2/Woman_turning_on_coastal_cliff_686cba08.jpg"),
    objectPosition: "50% 22%",
    ctaLabel: "EXPLORE RACK",
    targetCategory: "Boxy Hoodies",
  },
];

export const newDropApertureImage = localImg("/images2/Boy_and_girl_lounging_poolside_c0ca4699.jpg");

// ============================================================================
// 3. REAL-PEOPLE CATWALK / TRY THE LOOK RUNWAY (6 FULL-BODY TRANSPARENT PNGs)
//    Includes facing & flipX metadata so ALL models can align cohesively!
// ============================================================================
export type RunwayLook = {
  id: string;
  num: string;
  name: string;
  subtitle: string;
  modelImage: string;
  objectPosition: string;
  facing?: "front" | "left" | "right";
  flipX?: boolean;
  kind?: "cutout" | "editorial";
  location?: string;
  hotspots: Array<{ top: number; left: number; productId: string }>;
};

export const runwayLooks: RunwayLook[] = [
  {
    id: "runway-01",
    num: "01",
    name: "Milan Wool & Espresso",
    subtitle: "CAMEL OVERCOAT / PLEATED TROUSERS",
    modelImage: localImg("/cutouts/runway-01.png"),
    objectPosition: "50% 50%",
    facing: "front",
    hotspots: [
      { top: 34, left: 42, productId: "camel-wool-overcoat" },
      { top: 38, left: 52, productId: "beige-crop-sleeve" },
      { top: 62, left: 49, productId: "brown-pleated-trousers" },
    ],
  },
  {
    id: "runway-02",
    num: "02",
    name: "Studio Cargo Silhouette",
    subtitle: "ASYMMETRIC CROP / WIDE CARGO DENIM",
    modelImage: localImg("/cutouts/runway-02.png"),
    objectPosition: "50% 50%",
    facing: "left",
    flipX: true,
    hotspots: [
      { top: 31, left: 50, productId: "black-layered-crop" },
      { top: 58, left: 48, productId: "wide-cargo-denim" },
      { top: 86, left: 45, productId: "obsidian-street-sneaker" },
    ],
  },
  {
    id: "runway-03",
    num: "03",
    name: "Blush 420 GSM Set",
    subtitle: "PINK ZIPPER CROP / WIDE SWEATPANTS",
    modelImage: localImg("/cutouts/runway-03.png"),
    objectPosition: "50% 50%",
    facing: "front",
    hotspots: [
      { top: 35, left: 50, productId: "pink-zipper-crop" },
      { top: 64, left: 48, productId: "grey-pants" },
      { top: 88, left: 46, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "runway-04",
    num: "04",
    name: "After-Hours Moto",
    subtitle: "LEATHER MOTO BOMBER / SHIELD SHADES",
    modelImage: localImg("/cutouts/runway-04.png"),
    objectPosition: "50% 50%",
    facing: "left",
    flipX: true,
    hotspots: [
      { top: 17, left: 50, productId: "shield-sunglasses" },
      { top: 34, left: 47, productId: "leather-moto-jacket" },
      { top: 62, left: 51, productId: "black-pants" },
    ],
  },
  {
    id: "runway-05",
    num: "05",
    name: "Off-Duty Puffer Edit",
    subtitle: "ESPRESSO PUFFER / STRAIGHT DENIM",
    modelImage: localImg("/cutouts/runway-05.png"),
    objectPosition: "50% 50%",
    facing: "front",
    hotspots: [
      { top: 32, left: 48, productId: "studio-puffer-jacket" },
      { top: 60, left: 50, productId: "wide-cargo-denim" },
      { top: 87, left: 52, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "runway-06",
    num: "06",
    name: "Tailored Concrete",
    subtitle: "CHOCOLATE SUEDE MOTO / SAND TROUSERS",
    modelImage: localImg("/cutouts/runway-06.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    hotspots: [
      { top: 32, left: 48, productId: "suede-moto-jacket" },
      { top: 62, left: 51, productId: "grey-pants" },
      { top: 18, left: 50, productId: "shield-sunglasses" },
    ],
  },
  {
    id: "runway-07",
    num: "07",
    name: "Brutalist Cargo Walk",
    subtitle: "FITTED BABY TEE / TACTICAL CARGO",
    modelImage: localImg("/cutouts/runway-07.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "KATHMANDU UNDERGROUND",
    hotspots: [
      { top: 28, left: 48, productId: "berry-baby-tee" },
      { top: 56, left: 47, productId: "wide-cargo-denim" },
      { top: 90, left: 56, productId: "obsidian-street-sneaker" },
    ],
  },
  {
    id: "runway-08",
    num: "08",
    name: "Milan Oxblood Trench",
    subtitle: "LEATHER MOTO / AFTER-HOURS BOOTS",
    modelImage: localImg("/cutouts/runway-08.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "MILAN ARCADES · NIGHT",
    hotspots: [
      { top: 32, left: 48, productId: "leather-moto-jacket" },
      { top: 34, left: 26, productId: "cylindrical-mini-bag" },
      { top: 88, left: 26, productId: "obsidian-street-sneaker" },
    ],
  },
  {
    id: "runway-09",
    num: "09",
    name: "Blush Zip & Heather",
    subtitle: "DUSTY PINK ZIP / HEATHER SWEATPANT",
    modelImage: localImg("/cutouts/runway-09.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "STUDIO FLOOR 01",
    hotspots: [
      { top: 30, left: 50, productId: "pink-zipper-crop" },
      { top: 62, left: 50, productId: "grey-pants" },
      { top: 94, left: 46, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "runway-10",
    num: "10",
    name: "Cream Off-Shoulder Set",
    subtitle: "DRAPED SWEATSHIRT / CHARCOAL PANT",
    modelImage: localImg("/cutouts/runway-10.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "PLASTER ATELIER",
    hotspots: [
      { top: 30, left: 50, productId: "off-shoulder-knit" },
      { top: 60, left: 48, productId: "black-pants" },
      { top: 93, left: 39, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "runway-11",
    num: "11",
    name: "Underground Burgundy",
    subtitle: "420 GSM BOXY HOODIE / CARGO BLACK",
    modelImage: localImg("/cutouts/runway-11.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "CONCRETE VAULT",
    hotspots: [
      { top: 32, left: 49, productId: "burgundy-hoodie" },
      { top: 62, left: 52, productId: "wide-cargo-denim" },
      { top: 92, left: 56, productId: "obsidian-street-sneaker" },
    ],
  },
  {
    id: "runway-12",
    num: "12",
    name: "Washed Charcoal Bomber",
    subtitle: "STUDIO BOMBER / PLEATED TROUSER",
    modelImage: localImg("/cutouts/runway-12.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "RAW WALL STAGE",
    hotspots: [
      { top: 28, left: 50, productId: "studio-bomber-edition" },
      { top: 60, left: 48, productId: "black-pants" },
      { top: 30, left: 48, productId: "charcoal-full-tee" },
    ],
  },
  {
    id: "runway-13",
    num: "13",
    name: "Dusty Pink Parachute",
    subtitle: "BLUSH DOUBLE-ZIP / SLATE CARGO",
    modelImage: localImg("/cutouts/runway-13.png"),
    objectPosition: "50% 50%",
    facing: "right",
    kind: "cutout",
    location: "DAYLIGHT CONCRETE",
    hotspots: [
      { top: 30, left: 48, productId: "blush-zip-hoodie" },
      { top: 60, left: 51, productId: "grey-pants" },
      { top: 94, left: 44, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "runway-14",
    num: "14",
    name: "Spotlight Trench Exit",
    subtitle: "WOOL OVERCOAT / BLACK MINI DRESS",
    modelImage: localImg("/cutouts/runway-14.png"),
    objectPosition: "50% 50%",
    facing: "right",
    kind: "cutout",
    location: "OVERHEAD BEAM · FINALE",
    hotspots: [
      { top: 32, left: 44, productId: "camel-wool-overcoat" },
      { top: 44, left: 56, productId: "blazer-mini-dress" },
      { top: 86, left: 74, productId: "obsidian-street-sneaker" },
    ],
  },
  {
    id: "runway-15",
    num: "15",
    name: "Washed Burgundy Boxy",
    subtitle: "420 GSM HOODIE / HEATHER SWEATPANT",
    modelImage: localImg("/cutouts/runway-15.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "STUDIO CONCRETE",
    hotspots: [
      { top: 32, left: 49, productId: "burgundy-hoodie" },
      { top: 64, left: 48, productId: "grey-pants" },
      { top: 92, left: 56, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "runway-16",
    num: "16",
    name: "Oxblood Studio Set",
    subtitle: "BOX HOODIE / OBSIDIAN SWEATPANTS",
    modelImage: localImg("/cutouts/runway-16.png"),
    objectPosition: "50% 50%",
    facing: "front",
    kind: "cutout",
    location: "CYCLORAMA FLOOR",
    hotspots: [
      { top: 30, left: 48, productId: "burgundy-hoodie" },
      { top: 62, left: 50, productId: "black-pants" },
      { top: 93, left: 36, productId: "obsidian-street-sneaker" },
    ],
  },
];

// ============================================================================
// 4. 5-PERSON RADIAL 3D DEPTH ORBIT GALLERY (@HANZIFE STYLE — 5 UNIQUE MODELS)
// ============================================================================
export const radialOrbitLooks = [
  {
    id: "orbit-01",
    bundleTitle: "AFTER-HOURS NOIR SET",
    image: localImg("/images/Female_model_posing_in_studio_c8cce748.jpg"),
    pins: [
      { top: 32, left: 48, productId: "blazer-mini-dress" },
      { top: 52, left: 56, productId: "cylindrical-mini-bag" },
      { top: 76, left: 47, productId: "obsidian-street-sneaker" },
    ],
  },
  {
    id: "orbit-02",
    bundleTitle: "LAYERED KATHMANDU UTILITY",
    image: localImg("/images/Male_model_wearing_layered_outfit_fb17101f.jpg"),
    pins: [
      { top: 30, left: 50, productId: "workwear-zip-jacket" },
      { top: 48, left: 44, productId: "navy-hoodie" },
      { top: 68, left: 52, productId: "wide-cargo-denim" },
    ],
  },
  {
    id: "orbit-03",
    bundleTitle: "THE WEIGHTLESS STUDIO EDIT",
    image: localImg("/images2/Woman_jumping_in_studio_clothing_02a7a1c9.jpg"),
    pins: [
      { top: 31, left: 50, productId: "pink-crop-hoodie" },
      { top: 49, left: 45, productId: "satin-halter-top" },
      { top: 66, left: 53, productId: "micro-pleated-skirt" },
      { top: 83, left: 49, productId: "sculpted-runner-sneaker" },
    ],
  },
  {
    id: "orbit-04",
    bundleTitle: "SUNLIT TAILORED CAPSULE",
    image: localImg("/images2/Model_posing_in_linen_vest_99b033ed.jpg"),
    pins: [
      { top: 32, left: 50, productId: "cable-knit-cardigan" },
      { top: 52, left: 46, productId: "grey-pants" },
      { top: 74, left: 54, productId: "shield-sunglasses" },
    ],
  },
  {
    id: "orbit-05",
    bundleTitle: "420 GSM LOUNGE UNIFORM",
    image: localImg("/images/Model_wearing_hoodie_and_sweatpants_0e9ce4fa.jpg"),
    pins: [
      { top: 32, left: 49, productId: "brown-hoodie" },
      { top: 53, left: 54, productId: "black-pants" },
      { top: 76, left: 48, productId: "knit-beanie" },
    ],
  },
];

// ============================================================================
// 5. EXPLODING FANNED CARD DECKS (@UIUXZAID — 2 DECKS × 5 UNIQUE CARDS)
// ============================================================================
export type FannedCardItem = {
  id: string;
  productId: string;
  badge: string;
  badgeColor: string;
  image: string;
  tilt: number;
};

export const ultimateCollectionsDeck: FannedCardItem[] = [
  {
    id: "deck1-1",
    productId: "yellow-hoodie",
    badge: "420 GSM",
    badgeColor: "#111111",
    image: localImg("/images2/Woman_adjusting_butter-cream_hoodie_85e001b0.jpg"),
    tilt: -8,
  },
  {
    id: "deck1-2",
    productId: "pink-crop-hoodie",
    badge: "HOT DROP",
    badgeColor: "#b8324a",
    image: localImg("/images (2).jpg"),
    tilt: -4,
  },
  {
    id: "deck1-3",
    productId: "blazer-mini-dress",
    badge: "BEST SELLER",
    badgeColor: "#111111",
    image: localImg("/images (12).jpg"),
    tilt: 0,
  },
  {
    id: "deck1-4",
    productId: "blush-halter-dress",
    badge: "LIMITED",
    badgeColor: "#8a2c48",
    image: localImg("/images (11).jpg"),
    tilt: 4,
  },
  {
    id: "deck1-5",
    productId: "cylindrical-mini-bag",
    badge: "ATELIER",
    badgeColor: "#6e503c",
    image: localImg("/images (13).webp"),
    tilt: 8,
  },
];

export const bestSellingDeck: FannedCardItem[] = [
  {
    id: "deck2-1",
    productId: "black-hoodie",
    badge: "NO. 01",
    badgeColor: "#111111",
    image: localImg("/images (1).jpg"),
    tilt: -7,
  },
  {
    id: "deck2-2",
    productId: "sage-hoodie",
    badge: "420 GSM",
    badgeColor: "#2e5c3e",
    image: localImg("/images (6).jpg"),
    tilt: -3.5,
  },
  {
    id: "deck2-3",
    productId: "cable-knit-cardigan",
    badge: "PARIS EDIT",
    badgeColor: "#682834",
    image: localImg("/images (8).jpg"),
    tilt: 0,
  },
  {
    id: "deck2-4",
    productId: "cherry-zipper-crop",
    badge: "AFTER-HOURS",
    badgeColor: "#b8324a",
    image: localImg("/images (9).jpg"),
    tilt: 3.5,
  },
  {
    id: "deck2-5",
    productId: "off-shoulder-knit",
    badge: "BEST SELLER",
    badgeColor: "#111111",
    image: localImg("/images (4).jpg"),
    tilt: 7,
  },
];

// ============================================================================
// 6. 3D CONCAVE CURVED PERSPECTIVE CAROUSEL (ECHO+ — 7 UNIQUE EDITORIAL FRAMES)
// ============================================================================
export const curvedCarouselFrames = [
  {
    id: "curve-1",
    tag: "01 // MILAN STREET",
    title: "Daylight Silhouette",
    image: localImg("/images2/Woman_walking_in_Milan_eb1542f1.jpg"),
    productId: "camel-wool-overcoat",
  },
  {
    id: "curve-2",
    tag: "02 // RIVIERA",
    title: "Coastal Ease",
    image: localImg("/images2/Woman_smiling_on_beach_60e29906.jpg"),
    productId: "sage-hoodie",
  },
  {
    id: "curve-3",
    tag: "03 // GLASSHOUSE",
    title: "Collective Form",
    image: localImg("/images2/Young_adults_walking_in_glasshouse_3d38ab45.jpg"),
    productId: "black-hoodie",
  },
  {
    id: "curve-4",
    tag: "04 // ELEVATOR FLASH",
    title: "After-Hours Chemistry",
    image: localImg("/images2/Models_posing_in_luxury_elevator_50487c24.jpg"),
    productId: "blazer-mini-dress",
  },
  {
    id: "curve-5",
    tag: "05 // TERRACE",
    title: "Sunlit Proportion",
    image: localImg("/images2/Young_adults_posing_on_terrace_e28ab3bc.jpg"),
    productId: "yellow-hoodie",
  },
  {
    id: "curve-6",
    tag: "06 // WIDE DENIM STUDIO",
    title: "Off the Clock",
    image: localImg("/images (13).jpg"),
    productId: "wide-cargo-denim",
  },
  {
    id: "curve-7",
    tag: "07 // SCULPTURAL IVORY",
    title: "Studio Tension",
    image: localImg("/images (15).jpg"),
    productId: "blush-halter-dress",
  },
  {
    id: "curve-8",
    tag: "08 // ROOFTOP POOL",
    title: "Sunlit Silhouette",
    image: localImg("/images2/Woman_standing_by_rooftop_pool_9e76ab34.jpg"),
    productId: "sky-silk-overshirt",
  },
  {
    id: "curve-9",
    tag: "09 // CABANA LIGHT",
    title: "Golden Hour Ease",
    image: localImg("/images2/Woman_holding_glass_in_cabana_8ba5a05a.jpg"),
    productId: "blush-suiting-vest",
  },
  {
    id: "curve-10",
    tag: "10 // LUXURY CAR",
    title: "En Route",
    image: localImg("/images2/Woman_resting_in_luxury_car_cd69d34c.jpg"),
    productId: "studio-puffer-jacket",
  },
  {
    id: "curve-11",
    tag: "11 // DUO CHEMISTRY",
    title: "Standing Ground",
    image: localImg("/images2/Boy_and_girl_standing_af02f852.jpg"),
    productId: "studio-bomber-edition",
  },
  {
    id: "curve-12",
    tag: "12 // MARBLE STEPS",
    title: "Collective Arrival",
    image: localImg("/images2/Models_posing_on_marble_staircase_789405fd.jpg"),
    productId: "atelier-trench-vest",
  },
];

// ============================================================================
// 7. SURREAL EDITORIAL PORTAL FRAME (ECHO+)
// ============================================================================
export const portalManifestoMedia = {
  portalImage: localImg("/images2/Woman_leaning_on_yacht_railing_89cc62e4.jpg"),
  secondaryImage: localImg("/images2/Woman_resting_on_sun_lounger_2b7e4c08.jpg"),
};

// ============================================================================
// 8. GIANT STACKED SPOTLIGHT CATEGORY WALL (SYSTEMS DARK CHAPTER)
// ============================================================================
export const spotlightWallItems = [
  {
    id: "spot-lookbook",
    label: "LOOKBOOK",
    targetSection: "runway",
    category: "All",
    spec: "08 STUDIO RUNWAY FITS // 2026",
    image: localImg("/images/Four_young_adults_on_rooftop_0ed742bb.jpg"),
  },
  {
    id: "spot-hoodies",
    label: "BOXY HOODIES",
    targetSection: "shop-grid",
    category: "Boxy Hoodies",
    spec: "420 GSM WINTER FLEECE // NPR 2,200",
    image: localImg("/images/Young_adults_on_brutalist_rooftop_fc4e746e.jpg"),
  },
  {
    id: "spot-womens",
    label: "WOMENS CROPS",
    targetSection: "shop-grid",
    category: "Womenswear",
    spec: "LINT-FREE & 40–60KG ZIPPER // NPR 1,750+",
    image: localImg("/images2/Woman_posing_in_architectural_st…_ec03c6c5.jpg"),
  },
  {
    id: "spot-333",
    label: "ACCESSORIES",
    targetSection: "orbit-accessories",
    category: "Accessories & Footwear",
    spec: "FOOTWEAR • SHADES • LEATHER HARDWARE",
    image: localImg("/images2/Young_adults_at_luxury_party_1b663927.jpg"),
  },
];

// ============================================================================
// 9. 3D ELLIPTICAL ORBITAL ACCESSORIES & FOOTWEAR
// ============================================================================
export const orbitAccessoryIds = [
  "sculpted-runner-sneaker",
  "shield-sunglasses",
  "cylindrical-mini-bag",
  "obsidian-street-sneaker",
  "knit-beanie",
  "leather-utility-belt",
];

// ============================================================================
// 10. EDITORIAL LOOKBOOK & FROM THE JOURNAL (PURE AURA NON-SHOP GALLERY)
// ============================================================================
export const journalFeature = {
  id: "journal-hero",
  badge: "CAMPAIGN",
  date: "SPRING / SUMMER 2026",
  title: "After hours, in good company.",
  excerpt:
    "Between sunlit stone terraces, candid backstage mirrors, and late Kathmandu rooftops—LAYMON documents a generation moving on its own clock.",
  body: "We built LAYMON in Nepal to prove homegrown streetwear never needs to borrow its voice. From 420 GSM embroidered winter fleece to sunlit coastal layering, every release is cut in small, intentional runs and photographed with real collectives.",
  image: localImg("/images2/Young_adults_eating_and_laughing_96227351.jpg"),
};

export const journalCandidStrip = [
  {
    id: "candid-01",
    tag: "01 / CAMPAIGN",
    title: "After hours, in good company",
    readTime: "3 MIN",
    image: localImg("/images2/Young_adults_eating_and_laughing_96227351.jpg"),
    body: "Unscripted evenings across Kathmandu & Milan—heavyweight fleece draped casually between friends, flash film, and warm light.",
  },
  {
    id: "candid-02",
    tag: "02 / COASTLINE",
    title: "A study in blue",
    readTime: "2 MIN",
    image: localImg("/images2/Woman_smiling_on_beach_60e29906.jpg"),
    body: "Taking sunlit sky-blue silk overshirts and washed sage 420 GSM hoodies out to Mediterranean stone and coastal air.",
  },
  {
    id: "candid-03",
    tag: "03 / STUDIO",
    title: "The space in between",
    readTime: "3 MIN",
    image: localImg("/images2/Stylist_adjusting_model_collar_8ecfed9f.jpg"),
    body: "Quiet backstage moments inside the white-cyclorama studio while tuning collar weight, seam tension, and chrome rail balance.",
  },
  {
    id: "candid-04",
    tag: "04 / CANDID",
    title: "Off the clock",
    readTime: "2 MIN",
    image: localImg("/images2/Woman_drinking_iced_latte_ec214765.jpg"),
    body: "Morning iced lattes, butter-yellow winter fleece, and effortless wide-leg trousers worn without trying too hard.",
  },
];

export const btsSplitMedia = {
  eyebrow: "BEHIND THE STUDIO",
  headline: "A wardrobe. Your own way.",
  body: "Designed and constructed in Nepal in intentional small runs. Every silhouette is weighed on real bodies—never flat templates—so the shoulder drop, cuff tension, and drape feel unmistakably yours.",
  ctaLabel: "EXPLORE THE RACK",
  image: localImg("/images2/Woman_laughing_near_vintage_scooter_552b7cd6.jpg"),
};

export type ArchiveCategory = "ALL" | "COASTAL & RESORT" | "STUDIO & BTS" | "CITY & SQUAD" | "AFTER-HOURS";

export type EditorialAuraFrame = {
  id: string;
  caption: string;
  group: Exclude<ArchiveCategory, "ALL">;
  image: string;
};

export const editorialAuraGallery: EditorialAuraFrame[] = [
  // Featured First 12 (Best curated mix across all folders + root)
  { id: "ed-01", caption: "01 // PARIS STUDIO KNIT", group: "STUDIO & BTS", image: localImg("/images (3).jpg") },
  { id: "ed-02", caption: "02 // LOUVRE DAYLIGHT", group: "COASTAL & RESORT", image: localImg("/images (10).jpg") },
  { id: "ed-03", caption: "03 // BACKSTAGE STUDIO", group: "STUDIO & BTS", image: localImg("/images (14).jpg") },
  { id: "ed-04", caption: "04 // BALCONY SUNLIGHT", group: "COASTAL & RESORT", image: localImg("/images2/Woman_posing_on_balcony_2d764b72.jpg") },
  { id: "ed-05", caption: "05 // ROOFTOP COLLECTIVE", group: "CITY & SQUAD", image: localImg("/images2/Young_adults_lounging_on_rooftop_3374ac26.jpg") },
  { id: "ed-06", caption: "06 // HOTEL SHEETS EDIT", group: "AFTER-HOURS", image: localImg("/images2/Woman_lounging_on_hotel_sheets_b6f8b501.jpg") },
  { id: "ed-07", caption: "07 // BUTTER CREAM HOODIE", group: "STUDIO & BTS", image: localImg("/images2/Woman_adjusting_butter-cream_hoodie_85e001b0.jpg") },
  { id: "ed-08", caption: "08 // CORRIDOR MOTION", group: "CITY & SQUAD", image: localImg("/images/Models_walking_in_gallery_corridor_d3c3254a.jpg") },
  { id: "ed-09", caption: "09 // VINTAGE CAR RUN", group: "COASTAL & RESORT", image: localImg("/images2/Woman_posing_beside_vintage_car_850f6ef9.jpg") },
  { id: "ed-10", caption: "10 // FLIGHT CASE BTS", group: "STUDIO & BTS", image: localImg("/images2/Woman_sitting_on_flight_case_0780322e.jpg") },
  { id: "ed-11", caption: "11 // CONCRETE STUDIO", group: "CITY & SQUAD", image: localImg("/images2/Models_posing_in_concrete_studio_91cb20af.jpg") },
  { id: "ed-12", caption: "12 // VELVET ARMCHAIR", group: "AFTER-HOURS", image: localImg("/images2/Woman_sitting_in_velvet_armchair_f6d83297.jpg") },

  // Expanded Archive Wall (All remaining standout high-fashion frames!)
  { id: "ed-13", caption: "13 // BACKSTAGE LAUGHTER", group: "STUDIO & BTS", image: localImg("/images2/Woman_laughing_in_backstage_port…_b120bca6.jpg") },
  { id: "ed-14", caption: "14 // HOTEL BALCONY", group: "COASTAL & RESORT", image: localImg("/images2/Woman_posing_on_hotel_balcony_18f52bca.jpg") },
  { id: "ed-15", caption: "15 // BOULEVARD STRIDE", group: "CITY & SQUAD", image: localImg("/images2/Young_adults_walking_across_boul…_2099cadb.jpg") },
  { id: "ed-16", caption: "16 // BACK-TO-BACK TENSION", group: "AFTER-HOURS", image: localImg("/images/Girl_and_boy_sitting_back-to-back_a2dc11f5.jpg") },
  { id: "ed-17", caption: "17 // BUTTER CREAM HOODIE", group: "STUDIO & BTS", image: localImg("/images2/Woman_adjusting_butter-cream_hoodie_85e001b0.jpg") },
  { id: "ed-18", caption: "18 // COURTYARD LIGHT", group: "COASTAL & RESORT", image: localImg("/images2/Woman_posing_in_street_courtyard_a0cb8e11.jpg") },
  { id: "ed-19", caption: "19 // STREET PLAZA CREW", group: "CITY & SQUAD", image: localImg("/images2/Young_adults_posing_on_plaza_2bcc2556.jpg") },
  { id: "ed-20", caption: "20 // BACKSEAT GLANCE", group: "AFTER-HOURS", image: localImg("/images2/Woman_turning_head_in_car_b804508a.jpg") },
  { id: "ed-21", caption: "21 // STYLIST FITTING", group: "STUDIO & BTS", image: localImg("/images2/Stylist_adjusting_model's_clothing_f766876b.jpg") },
  { id: "ed-22", caption: "22 // STUDIO FLOOR LOUNGE", group: "STUDIO & BTS", image: localImg("/images2/Models_lounging_in_studio_floor_ba479517.jpg") },
  { id: "ed-23", caption: "23 // OVER THE SHOULDER", group: "AFTER-HOURS", image: localImg("/images2/Woman_looking_over_shoulder_8fd97e65.jpg") },
  { id: "ed-24", caption: "24 // RED CAR COLLECTIVE", group: "CITY & SQUAD", image: localImg("/images2/Youths_posing_near_red_car_7d624eb6.jpg") },
  { id: "ed-25", caption: "25 // STOREFRONT WALK", group: "CITY & SQUAD", image: localImg("/images2/Young_adults_walking_past_storef…_62d14dae.jpg") },
  { id: "ed-26", caption: "26 // HOTEL FLOOR RECLINE", group: "AFTER-HOURS", image: localImg("/images2/Woman_reclining_on_hotel_floor_5881c862.jpg") },
  { id: "ed-27", caption: "27 // STUDIO DRESS POSE", group: "STUDIO & BTS", image: localImg("/images2/Woman_posing_in_studio_dress_42b1780b.jpg") },
  { id: "ed-28", caption: "28 // TWO WOMEN ON STAIRS", group: "COASTAL & RESORT", image: localImg("/images2/Two_women_relaxing_on_stairs_d9a27b6a.jpg") },
  { id: "ed-29", caption: "29 // COAT IN MOTION", group: "CITY & SQUAD", image: localImg("/images2/Woman_tossing_hair_in_coat_cd16651d.jpg") },
  { id: "ed-30", caption: "30 // LIP GLOSS MIRROR", group: "STUDIO & BTS", image: localImg("/images2/Young_woman_applying_lip_gloss_32199e13.jpg") },
  { id: "ed-31", caption: "31 // BEDROOM RECLINE", group: "AFTER-HOURS", image: localImg("/images2/Young_woman_reclining_on_bed_919674ab.jpg") },
  { id: "ed-32", caption: "32 // PAVEMENT EDITORIAL", group: "AFTER-HOURS", image: localImg("/images/Models_lying_on_pavement_73f60f63.jpg") },
  { id: "ed-33", caption: "33 // MAN & WOMAN BY CAR", group: "CITY & SQUAD", image: localImg("/images2/Man_and_woman_by_car_71f2132d.jpg") },
  { id: "ed-34", caption: "34 // BACKSTAGE CURTAIN", group: "STUDIO & BTS", image: localImg("/images2/Model_walking_past_backstage_cur…_8ce80149.jpg") },
  { id: "ed-35", caption: "35 // STUDIO WALL LEAN", group: "STUDIO & BTS", image: localImg("/images2/Models_leaning_against_studio_wall_c3190de6.jpg") },
  { id: "ed-36", caption: "36 // LAUGHING ON STAIRS", group: "COASTAL & RESORT", image: localImg("/images2/Young_adults_laughing_on_stairs_31c4e57f.jpg") },
  { id: "ed-37", caption: "37 // LOUNGE SOFA SQUAD", group: "AFTER-HOURS", image: localImg("/images2/Young_adults_sitting_on_sofa_685ccca0.jpg") },
  { id: "ed-38", caption: "38 // STREETWALK COLLECTIVE", group: "CITY & SQUAD", image: localImg("/images2/Stylish_young_adults_walking_street_7b04104c.jpg") },
  { id: "ed-39", caption: "39 // STUDIO MIRROR CHECK", group: "STUDIO & BTS", image: localImg("/images/Woman_checking_studio_mirror_66f4bcb0.jpg") },
  { id: "ed-40", caption: "40 // CONCRETE WALL POSE", group: "AFTER-HOURS", image: localImg("/images/Woman_posing_against_concrete_wall_61b25c1c.jpg") },
  { id: "ed-41", caption: "41 // ALLEY HOODIE FLASH", group: "AFTER-HOURS", image: localImg("/images/Woman_wearing_hoodie_in_alley_b36a32b6.jpg") },
  { id: "ed-42", caption: "42 // ROOFTOP SKYLINE", group: "CITY & SQUAD", image: localImg("/images/Young_adults_standing_on_rooftop_3b1e097d.jpg") },
  { id: "ed-43", caption: "43 // BLACK CAR FLASH", group: "AFTER-HOURS", image: localImg("/images/Models_posing_near_black_car_1e720e0e.jpg") },
  { id: "ed-44", caption: "44 // STUDIO GROUP 01", group: "STUDIO & BTS", image: localImg("/images2/Young_adults_posing_in_studio_6b0ebf10.jpg") },
  { id: "ed-45", caption: "45 // STUDIO GROUP 02", group: "STUDIO & BTS", image: localImg("/images2/Young_adults_posing_in_studio_6b1cefe2.jpg") },
  { id: "ed-46", caption: "46 // STUDIO GROUP 03", group: "STUDIO & BTS", image: localImg("/images2/Young_adults_posing_in_studio_f6aa58e5.jpg") },
  { id: "ed-47", caption: "47 // STEPS COLLECTIVE", group: "CITY & SQUAD", image: localImg("/images2/Young_adults_posing_on_steps_85cd6a4d.jpg") },
  { id: "ed-48", caption: "48 // DOORWAY DUO", group: "CITY & SQUAD", image: localImg("/images2/Young_adults_standing_by_door_fe6c92f4.jpg") },
  { id: "ed-49", caption: "49 // STUDIO BACKDROP LAUGH", group: "STUDIO & BTS", image: localImg("/images2/Woman_laughing_in_studio_backdrop_eb5de4a7.jpg") },
  { id: "ed-50", caption: "50 // HOTEL BATHROOM FLASH", group: "AFTER-HOURS", image: localImg("/images2/Woman_posing_in_hotel_bathroom_26fad800.jpg") },
  { id: "ed-51", caption: "51 // GREEN HOODIE PORTRAIT", group: "CITY & SQUAD", image: localImg("/images/Young_man_wearing_green_hoodie_10702180.jpg") },
  { id: "ed-52", caption: "52 // KNIT CARDIGAN STUDIO", group: "STUDIO & BTS", image: localImg("/images/Model_wearing_knit_cardigan_59b50cb1.jpg") },
  { id: "ed-53", caption: "53 // WORKWEAR TURN", group: "CITY & SQUAD", image: localImg("/images/Woman_turning_in_workwear_jacket_edd754a3.jpg") },
  { id: "ed-54", caption: "54 // CONCRETE STAIRS", group: "CITY & SQUAD", image: localImg("/images/Young_adults_on_concrete_stairs_4f5a2b17.jpg") },
];

export const newsletterModalImage = localImg("/images2/Woman_applying_lip_gloss_459afb3b.jpg");

export const menuHoverMedia: Record<string, { src: string; caption: string }> = {
  runway: { src: localImg("/images2/Three_women_walking_in_plaza_6805f302.jpg"), caption: "CATWALK RUNWAY" },
  rack: { src: localImg("/images2/Woman_stepping_through_studio_racks_6507f634.jpg"), caption: "CHROME HANGING RAIL" },
  "radial-orbit": { src: localImg("/images2/Models_posing_in_modern_gallery_cc4c312a.jpg"), caption: "RADIAL 3D CAPSULE" },
  collections: { src: localImg("/images2/Models_laughing_in_studio_4b4ebb51.jpg"), caption: "FANNED COLLECTIONS" },
  "curved-carousel": { src: localImg("/images2/Woman_walking_in_Milan_eb1542f1.jpg"), caption: "3D CURVED GALLERY" },
  "spotlight-wall": { src: localImg("/images/Four_young_adults_on_rooftop_0ed742bb.jpg"), caption: "SPOTLIGHT CHAPTERS" },
  "shop-grid": { src: localImg("/images/Streetwear_hoodies_on_hanging_rack_4a915389.jpg"), caption: "SHOP ALL PRODUCTS" },
  "orbit-accessories": { src: localImg("/images2/Lookbook_and_sunglasses_on_surface_ccf2eacd.jpg"), caption: "ORBIT ACCESSORIES" },
  "prism-333": { src: localImg("/images2/Folded_cotton_tees_rainbow_arran…_7bda468c.jpg"), caption: "333 COLOR PRISM" },
  "fit-studio": { src: localImg("/images2/Stylist_adjusting_model's_clothing_b7295fa2.jpg"), caption: "INTERACTIVE FIT DIAL" },
  journal: { src: localImg("/images2/Young_women_sitting_at_cafe_c0429191.jpg"), caption: "FROM THE JOURNAL" },
};

// ============================================================================
// FILTERING, PRICING, FIT DIAL & CART HELPERS
// ============================================================================
export const rackCategoryPills = [
  "All",
  "Womenswear",
  "Boxy Hoodies",
  "Crops & Zippers",
  "Bottoms",
  "Atelier",
  "333 Tees",
] as const;

export function matchesCategory(p: Product, category: string) {
  if (category === "All") return true;
  if (category === "Womenswear") return !!p.womenswear;
  if (category === "Boxy Hoodies") return p.category === "Boxy Hoodies";
  if (category === "Crops & Zippers") {
    return (
      p.category === "Crop Hoodies" ||
      p.category === "Zipper Crops" ||
      p.category === "Crop Full Sleeves"
    );
  }
  if (category === "Bottoms") return p.category === "Sweatpants" || p.category === "Bottoms & Denim";
  if (category === "Atelier") {
    return (
      p.category === "Atelier Outerwear" ||
      p.category === "Atelier Dresses & Tops" ||
      p.category === "Accessories & Footwear"
    );
  }
  if (category === "333 Tees") return p.category === "333 Tees" || p.category === "Full Sleeves Tees";
  return p.category === category;
}

export const chromeRailProducts = products.filter((p) => p.onChromeRail);
export const shopGridProducts = products.filter((p) => p.featuredInGrid);

export function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export function estimateSize(height: number, weight: number, vibe: FitVibe = "Boxy Oversized"): Size | null {
  if (
    !Number.isFinite(height) ||
    !Number.isFinite(weight) ||
    height < 120 ||
    height > 220 ||
    weight < 30 ||
    weight > 180
  ) {
    return null;
  }
  const bias = vibe === "Boxy Oversized" ? 3 : -3;
  const score = weight + (height - 165) * 0.35 + bias;
  if (score < 48) return "XS";
  if (score < 56) return "S";
  if (score < 70) return "M";
  if (score < 84) return "L";
  if (score < 98) return "XL";
  return "XXL";
}

export type BagItem = { productId: string; size: Size; quantity: number };

export const npr = (value: number) => `NPR ${value.toLocaleString("en-US")}`;
export const productById = (id: string) => products.find((p) => p.id === id);
export const skuFor = (p: Product, size: Size) =>
  `SKU-LYM-${p.color.toUpperCase().replaceAll(" ", "-")}-${size}`;
export const swatchesFor = (p: Product) => products.filter((v) => v.swatchGroup === p.swatchGroup);

export const subtotal = (bag: BagItem[]) =>
  bag.reduce((sum, item) => sum + (productById(item.productId)?.price ?? 0) * item.quantity, 0);

export function addToBag(bag: BagItem[], productId: string, size: Size, qty = 1): BagItem[] {
  const p = productById(productId);
  if (!p || p.stock[size] === 0) return bag;
  const current = bag.find((i) => i.productId === productId && i.size === size);
  const maxQty = p.stock[size];
  if (current) {
    const nextQty = Math.min(maxQty, current.quantity + qty);
    return bag.map((i) => (i === current ? { ...i, quantity: nextQty } : i));
  }
  return [...bag, { productId, size, quantity: Math.min(maxQty, Math.max(1, qty)) }];
}

export function upsellProducts(bag: BagItem[]): Product[] {
  const inBag = new Set(bag.map((i) => i.productId));
  const candidates = ["black-pants", "shield-sunglasses", "knit-beanie", "tee333-rani-pink"];
  return candidates
    .filter((id) => !inBag.has(id))
    .map(productById)
    .filter((p): p is Product => !!p)
    .slice(0, 2);
}

export const validNepalPhone = (phone: string) =>
  /^\+977[\s-]?[9][678]\d{8}$/.test(phone.trim().replace(/[\s-]/g, ""));
