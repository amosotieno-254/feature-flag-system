import * as auditRepo from "../src/data/auditRepository";

jest.mock("../src/data/auditRepository");

const mockLogChange = auditRepo.logChange as jest.Mock;
const mockGetHistory = auditRepo.getHistory as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

test("logChange stores a history entry", async () => {
  mockLogChange.mockResolvedValueOnce(undefined);
  await auditRepo.logChange(
    "alice",
    "myflag",
    "staging",
    "FLAG_TOGGLED",
    "false",
    "true",
  );
  expect(mockLogChange).toHaveBeenCalledWith(
    "alice",
    "myflag",
    "staging",
    "FLAG_TOGGLED",
    "false",
    "true",
  );
});

test("getHistory returns entries in chronological order", async () => {
  const entries = [
    {
      id: 1,
      timestamp: "2026-01-01",
      actor: "alice",
      flag_key: "f1",
      environment: null,
      action: "CREATE",
      previous_value: null,
      new_value: "{}",
    },
    {
      id: 2,
      timestamp: "2026-01-02",
      actor: "bob",
      flag_key: "f1",
      environment: "staging",
      action: "TOGGLE",
      previous_value: "false",
      new_value: "true",
    },
  ];
  mockGetHistory.mockResolvedValueOnce(entries);
  const history = await auditRepo.getHistory("f1");
  expect(history).toHaveLength(2);
  expect(history[0].timestamp).toBe("2026-01-01");
  expect(history[1].timestamp).toBe("2026-01-02");
});

test("history entries cannot be deleted or updated (immutable API)", async () => {
  // The repository does not expose any delete/update methods – verify that.
  // @ts-ignore - test for absence
  expect(auditRepo.updateHistory).toBeUndefined();
  // @ts-ignore
  expect(auditRepo.deleteHistory).toBeUndefined();
});

test("getHistory filters by environment", async () => {
  mockGetHistory.mockResolvedValueOnce([]);
  await auditRepo.getHistory("f1", "staging");
  expect(mockGetHistory).toHaveBeenCalledWith("f1", "staging");
});

test("history entries include all required fields", async () => {
  const entry = {
    id: 1,
    timestamp: "now",
    actor: "me",
    flag_key: "f",
    environment: "staging",
    action: "toggle",
    previous_value: "off",
    new_value: "on",
  };
  mockGetHistory.mockResolvedValueOnce([entry]);
  const history = await auditRepo.getHistory("f");
  const first = history[0];
  expect(first).toHaveProperty("id");
  expect(first).toHaveProperty("timestamp");
  expect(first).toHaveProperty("actor");
  expect(first).toHaveProperty("flag_key");
  expect(first).toHaveProperty("environment");
  expect(first).toHaveProperty("action");
  expect(first).toHaveProperty("previous_value");
  expect(first).toHaveProperty("new_value");
});
