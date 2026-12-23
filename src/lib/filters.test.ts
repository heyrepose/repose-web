import { describe, expect, it } from "vitest";
import {
  filterChips,
  savedSearchBody,
  searchParamsFor,
  splitList,
  toggleInList,
} from "./filters";

describe("splitList / toggleInList", () => {
  it("splits comma lists and ignores empties", () => {
    expect(splitList("a,,b")).toEqual(["a", "b"]);
    expect(splitList(undefined)).toEqual([]);
  });

  it("adds a missing value and removes a present one", () => {
    expect(toggleInList(undefined, "GOOD")).toBe("GOOD");
    expect(toggleInList("GOOD", "VERY_GOOD")).toBe("GOOD,VERY_GOOD");
    expect(toggleInList("GOOD,VERY_GOOD", "GOOD")).toBe("VERY_GOOD");
  });

  it("returns undefined when the last value is removed", () => {
    expect(toggleInList("GOOD", "GOOD")).toBeUndefined();
  });
});

describe("filterChips", () => {
  it("builds a chip per value with the filters left after removing it", () => {
    const chips = filterChips({ brand: "Zara,Burberry", size: "M" });
    expect(chips.map((c) => c.id)).toEqual(["brand:Zara", "brand:Burberry", "size:M"]);
    expect(chips[0].without.brand).toBe("Burberry");
    expect(chips[2].without.size).toBeUndefined();
  });

  it("labels conditions with the badge name and prices as a range", () => {
    const chips = filterChips({ condition: "VERY_GOOD", minPrice: "50", maxPrice: "200" });
    expect(chips[0].label).toBe("Very Good");
    expect(chips[1].label).toBe("AED 50–200");
  });

  it("treats a category as removable only when a namer is given", () => {
    expect(filterChips({ category: "women" })).toHaveLength(0);
    const chips = filterChips({ category: "women" }, () => "Women");
    expect(chips[0].label).toBe("Women");
    expect(chips[0].without.category).toBeUndefined();
  });

  it("uses open-ended price labels", () => {
    expect(filterChips({ minPrice: "50" })[0].label).toBe("From AED 50");
    expect(filterChips({ maxPrice: "200" })[0].label).toBe("Up to AED 200");
  });
});

describe("searchParamsFor", () => {
  it("skips empty values and lets filters override extras", () => {
    const params = searchParamsFor({ brand: "Zara", size: "" }, { q: "linen", brand: "x" });
    expect(params.get("q")).toBe("linen");
    expect(params.get("brand")).toBe("Zara");
    expect(params.has("size")).toBe(false);
  });
});

describe("savedSearchBody", () => {
  it("is null with nothing to save", () => {
    expect(savedSearchBody("  ", {})).toBeNull();
  });

  it("turns comma lists into arrays and prices into numbers", () => {
    expect(
      savedSearchBody("trench", {
        category: "women",
        brand: "Zara,Mango",
        minPrice: "50",
      }),
    ).toEqual({ q: "trench", category: "women", brand: ["Zara", "Mango"], minPrice: 50 });
  });
});
