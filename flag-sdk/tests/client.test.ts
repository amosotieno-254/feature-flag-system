import { FeatureFlagClient } from "../src/index";

global.fetch = jest.fn() as jest.Mock;

afterEach(() => {
  jest.clearAllMocks();
});

describe("FeatureFlagClient", () => {
  const client = new FeatureFlagClient("http://localhost:3000", "staging");

  test("returns true when service says enabled", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ flag: "test", enabled: true, reason: "TARGETED" }),
    });

    const result = await client.isEnabled("test", "user1");
    expect(result).toBe(true);
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:3000/evaluate?flag=test&user=user1&env=staging",
    );
  });

  test("returns false when service says disabled", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        flag: "test",
        enabled: false,
        reason: "FLAG_OFF_IN_ENV",
      }),
    });

    const result = await client.isEnabled("test", "user2");
    expect(result).toBe(false);
  });

  test("returns default value (false) on network error", async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("Connection refused"));

    const result = await client.isEnabled("any", "user", false);
    expect(result).toBe(false);
  });

  test("returns default value (custom) on non-OK response", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    const result = await client.isEnabled("flag", "user", false);
    expect(result).toBe(false);
  });

  test("returns custom default when true is passed as fallback", async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("timeout"));

    const result = await client.isEnabled("flag", "user", true);
    expect(result).toBe(true);
  });
});
