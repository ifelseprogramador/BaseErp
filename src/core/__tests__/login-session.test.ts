import { describe, expect, it } from "vitest";
import { isNewSession } from "../login-session";

describe("isNewSession", () => {
  it("sem cookie é sessão nova", () => {
    expect(isNewSession(undefined, "u1")).toBe(true);
  });
  it("cookie da mesma pessoa não é sessão nova", () => {
    expect(isNewSession("u1", "u1")).toBe(false);
  });
  it("cookie de outra pessoa (troca de conta) é sessão nova", () => {
    expect(isNewSession("u2", "u1")).toBe(true);
  });
});
