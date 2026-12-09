import { describe, it, expect } from "vitest";
import { parseHash } from "../src/router.js";

describe("parseHash", () => {
  it("garde une vue connue", () => expect(parseHash("#haskell")).toBe("haskell"));
  it("vide -> accueil", () => expect(parseHash("")).toBe("accueil"));
  it("refuse #/chemin", () => expect(parseHash("#/x")).toBe("accueil"));
  it("inconnu -> accueil", () => expect(parseHash("#inconnu")).toBe("accueil"));
  it("section aujourdhui", () => expect(parseHash("#aujourdhui")).toBe("aujourdhui"));
  it("TD connu", () => expect(parseHash("#haskell-td3")).toBe("haskell-td3"));
});
