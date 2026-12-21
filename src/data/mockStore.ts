import campaign from "@/assets/campaign.asset.json";
import lookbook from "@/assets/lookbook.asset.json";
import h0 from "@/assets/hoodies-0.asset.json";
import h1 from "@/assets/hoodies-1.asset.json";
import h2 from "@/assets/hoodies-2.asset.json";
import h3 from "@/assets/hoodies-3.asset.json";
import h4 from "@/assets/hoodies-4.asset.json";
import b0 from "@/assets/basics-0.asset.json";
import b1 from "@/assets/basics-1.asset.json";
import b2 from "@/assets/basics-2.asset.json";
import b3 from "@/assets/basics-3.asset.json";
export const campaignImage = campaign.url;
export const lookbookImage = lookbook.url;
export const sizes = ["S", "M", "L", "XL"] as const;
export type Size = (typeof sizes)[number];
export type Category = "Hoodies" | "Sweatpants" | "Tees";
export type Product = {
  id: string;
  name: string;
  category: Category;
  color: string;
  colorCode: string;
  image: string;
  price: number;
  gsm: number;
  stock: Record<Size, number>;
  badge: string;
  drop: number;
};
const stock: Record<Size, number> = { S: 8, M: 12, L: 3, XL: 0 };
export const products: Product[] = [
  {
    id: "black-hoodie",
    name: "Black Boxy Hoodie",
    category: "Hoodies",
    color: "Black",
    colorCode: "#222222",
    image: h0.url,
    price: 2200,
    gsm: 420,
    stock: { ...stock },
    badge: "NEW",
    drop: 4,
  },
  {
    id: "burgundy-hoodie",
    name: "Burgundy Boxy Hoodie",
    category: "Hoodies",
    color: "Burgundy",
    colorCode: "#652b35",
    image: h1.url,
    price: 2200,
    gsm: 420,
    stock: { ...stock },
    badge: "NEW",
    drop: 4,
  },
  {
    id: "forest-hoodie",
    name: "Forest Green Boxy Hoodie",
    category: "Hoodies",
    color: "Forest Green",
    colorCode: "#314c3d",
    image: h2.url,
    price: 2200,
    gsm: 420,
    stock: { ...stock },
    badge: "LOW STOCK",
    drop: 4,
  },
  {
    id: "ash-hoodie",
    name: "Ash Grey Boxy Hoodie",
    category: "Hoodies",
    color: "Ash Grey",
    colorCode: "#b3b3ad",
    image: h3.url,
    price: 2200,
    gsm: 420,
    stock: { ...stock },
    badge: "NEW",
    drop: 4,
  },
  {
    id: "pink-hoodie",
    name: "Dusty Pink Boxy Hoodie",
    category: "Hoodies",
    color: "Dusty Pink",
    colorCode: "#c28f92",
    image: h4.url,
    price: 2200,
    gsm: 420,
    stock: { ...stock },
    badge: "NEW",
    drop: 4,
  },
  {
    id: "black-pants",
    name: "Heavyweight Sweatpants",
    category: "Sweatpants",
    color: "Black",
    colorCode: "#222222",
    image: b0.url,
    price: 1800,
    gsm: 380,
    stock: { ...stock },
    badge: "ESSENTIAL",
    drop: 2,
  },
  {
    id: "grey-pants",
    name: "Heavyweight Sweatpants",
    category: "Sweatpants",
    color: "Ash Grey",
    colorCode: "#b3b3ad",
    image: b1.url,
    price: 1800,
    gsm: 380,
    stock: { ...stock },
    badge: "ESSENTIAL",
    drop: 2,
  },
  {
    id: "brown-tee",
    name: "Relaxed Drop Tee",
    category: "Tees",
    color: "Brown",
    colorCode: "#735640",
    image: b2.url,
    price: 1200,
    gsm: 240,
    stock: { ...stock },
    badge: "LOW STOCK",
    drop: 3,
  },
  {
    id: "beige-tee",
    name: "Relaxed Drop Tee",
    category: "Tees",
    color: "Beige",
    colorCode: "#cfbfa7",
    image: b3.url,
    price: 1200,
    gsm: 240,
    stock: { ...stock },
    badge: "ESSENTIAL",
    drop: 3,
  },
];
export const looks = [
  {
    id: 1,
    title: "The off-duty uniform",
    subtitle: "BURGUNDY / CHARCOAL",
    position: 0,
    items: ["burgundy-hoodie", "brown-tee", "black-pants"],
  },
  {
    id: 2,
    title: "A different kind of green",
    subtitle: "FOREST / ASH",
    position: 50,
    items: ["forest-hoodie", "beige-tee", "grey-pants"],
  },
  {
    id: 3,
    title: "Less, but better.",
    subtitle: "BLACK / BLACK",
    position: 100,
    items: ["black-hoodie", "brown-tee", "black-pants"],
  },
];
export const chapters = [
  {
    drop: 2,
    title: "The everyday essentials.",
    label: "2nd Drop — Essentials",
    category: "Sweatpants" as Category,
    image: b1.url,
  },
  {
    drop: 3,
    title: "Room to be yourself.",
    label: "3rd Drop — Tees",
    category: "Tees" as Category,
    image: b2.url,
  },
  {
    drop: 4,
    title: "A heavier statement.",
    label: "4th Drop — Boxy Hoodies",
    category: "Hoodies" as Category,
    image: h1.url,
  },
];
export const journal = [
  {
    id: "details",
    number: "01",
    tag: "THE DETAILS",
    title: "Small stitch. Big intention.",
    image: h2.url,
    body: "Quiet by design. Our embroidered mark sits close to the fabric, not above it. Drop 04 is a study in texture: heavyweight cotton, a generous shoulder, and the details you feel before you see. This is a sample studio story for the LAYMON collection.",
  },
  {
    id: "streets",
    number: "02",
    tag: "OUTSIDE THE STUDIO",
    title: "From our city, for your everyday.",
    image: campaign.url,
    body: "Kathmandu is our point of departure. Between concrete rooftops and the streets below, we find our rhythm. Clothes for moving through your own city, at your own pace. This editorial is a mock story with original generated campaign imagery.",
  },
  {
    id: "process",
    number: "03",
    tag: "THE PROCESS",
    title: "Built to become your uniform.",
    image: lookbook.url,
    body: "A boxy cut. A little more weight. A palette that makes getting dressed feel effortless. This collection brings the hoodie, tee, and sweatpant together in one considered lineup. Sample editorial content — real production and packaging stories can replace it.",
  },
];
export type BagItem = { productId: string; size: Size; quantity: number };
export const npr = (value: number) => `NPR ${value.toLocaleString("en-US")}`;
export const productById = (id: string) => products.find((p) => p.id === id);
export const subtotal = (bag: BagItem[]) =>
  bag.reduce((sum, item) => sum + (productById(item.productId)?.price ?? 0) * item.quantity, 0);
export function addToBag(bag: BagItem[], productId: string, size: Size): BagItem[] {
  const p = productById(productId);
  if (!p || p.stock[size] === 0) return bag;
  const current = bag.find((i) => i.productId === productId && i.size === size);
  if (current && current.quantity >= p.stock[size]) return bag;
  return current
    ? bag.map((i) => (i === current ? { ...i, quantity: i.quantity + 1 } : i))
    : [...bag, { productId, size, quantity: 1 }];
}
export const validNepalPhone = (phone: string) =>
  /^\+977[\s-]?[9][678]\d{8}$/.test(phone.trim().replace(/[\s-]/g, ""));
