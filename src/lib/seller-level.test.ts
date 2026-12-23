import { describe, expect, it } from "vitest";
import { levelIndex, nextLevelHint, sellerLevel } from "./seller-level";

describe("sellerLevel", () => {
  it("starts everyone as a new seller", () => {
    expect(sellerLevel({ itemsSold: 0 }).key).toBe("new");
  });

  it("moves up with sales", () => {
    expect(sellerLevel({ itemsSold: 1 }).key).toBe("rising");
    expect(sellerLevel({ itemsSold: 5 }).key).toBe("trusted");
  });

  it("needs good reviews as well as sales for top seller", () => {
    expect(sellerLevel({ itemsSold: 40 }).key).toBe("trusted");
    expect(
      sellerLevel({ itemsSold: 40, ratingAvg: 4.8, ratingCount: 2 }).key,
    ).toBe("trusted");
    expect(
      sellerLevel({ itemsSold: 40, ratingAvg: 4.2, ratingCount: 10 }).key,
    ).toBe("trusted");
    expect(
      sellerLevel({ itemsSold: 40, ratingAvg: 4.8, ratingCount: 10 }).key,
    ).toBe("top");
  });
});

describe("nextLevelHint", () => {
  it("counts the sales left", () => {
    const hint = nextLevelHint({ itemsSold: 2 })!;
    expect(hint.next.key).toBe("trusted");
    expect(hint.salesLeft).toBe(3);
  });

  it("says reviews are needed once the sales are there", () => {
    const hint = nextLevelHint({ itemsSold: 25 })!;
    expect(hint.next.key).toBe("top");
    expect(hint.salesLeft).toBe(0);
    expect(hint.needsReviews).toBe(true);
  });

  it("is null at the top", () => {
    expect(nextLevelHint({ itemsSold: 30, ratingAvg: 5, ratingCount: 9 })).toBeNull();
  });
});

describe("levelIndex", () => {
  it("orders levels", () => {
    expect(levelIndex("top")).toBeGreaterThan(levelIndex("new"));
  });
});
