import { describe, it, expect } from "vitest";
import { addToBag, subtotal, validNepalPhone, products } from "@/data/mockStore";
describe("mock LAYMON shopping rules", () => {
  it("uses the requested NPR prices", () => {
    expect(products.filter((p) => p.category === "Hoodies").every((p) => p.price === 2200)).toBe(
      true,
    );
    expect(products.find((p) => p.category === "Sweatpants")?.price).toBe(1800);
    expect(products.find((p) => p.category === "Tees")?.price).toBe(1200);
  });
  it("merges identical color/size and computes the live subtotal", () => {
    let bag = addToBag([], "black-hoodie", "M");
    bag = addToBag(bag, "black-hoodie", "M");
    bag = addToBag(bag, "grey-pants", "S");
    expect(bag).toHaveLength(2);
    expect(bag[0]?.quantity).toBe(2);
    expect(subtotal(bag)).toBe(6200);
  });
  it("blocks sold-out sizes and caps low stock at three", () => {
    expect(addToBag([], "black-hoodie", "XL")).toEqual([]);
    let bag = addToBag([], "black-hoodie", "L");
    for (let i = 0; i < 5; i++) bag = addToBag(bag, "black-hoodie", "L");
    expect(bag[0]?.quantity).toBe(3);
  });
  it("requires a valid +977 mobile phone", () => {
    expect(validNepalPhone("+977 9841234567")).toBe(true);
    expect(validNepalPhone("9841234567")).toBe(false);
    expect(validNepalPhone("+977123")).toBe(false);
  });
});
