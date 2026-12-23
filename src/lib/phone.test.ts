import { describe, expect, it } from "vitest";
import { isValidPhone, toE164, toIdentifier } from "./phone";

describe("toE164", () => {
  it.each([
    ["050 123 4567", "+971501234567"],
    ["0501234567", "+971501234567"],
    ["501234567", "+971501234567"],
    ["971501234567", "+971501234567"],
    ["00971501234567", "+971501234567"],
    ["+971 50 123 4567", "+971501234567"],
    ["(050) 123-4567", "+971501234567"],
  ])("normalises %s", (input, expected) => {
    expect(toE164(input)).toBe(expected);
  });

  it("only strips punctuation from non-UAE numbers", () => {
    expect(toE164("+44 7700 900123")).toBe("+447700900123");
    expect(toE164("12345")).toBe("12345");
  });
});

describe("isValidPhone", () => {
  it("accepts UAE mobiles in common forms", () => {
    expect(isValidPhone("050 123 4567")).toBe(true);
    expect(isValidPhone("+971501234567")).toBe(true);
  });
  it("rejects short or non-international input", () => {
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("")).toBe(false);
  });
});

describe("toIdentifier", () => {
  it("keeps emails as typed (trimmed) and normalises phones", () => {
    expect(toIdentifier("  Amara@Repose.ae ")).toBe("Amara@Repose.ae");
    expect(toIdentifier("0501234567")).toBe("+971501234567");
  });
});
