import * as flagRepo from "../src/data/flagRepository";

jest.mock("../src/data/flagRepository");

const mockAddTarget = flagRepo.addTarget as jest.Mock;
const mockRemoveTarget = flagRepo.removeTarget as jest.Mock;
const mockGetTargetingList = flagRepo.getTargetingList as jest.Mock;
const mockIsUserTargeted = flagRepo.isUserTargeted as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

test("addTarget adds a user to targeting list", async () => {
  mockAddTarget.mockResolvedValueOnce(undefined);
  await flagRepo.addTarget(1, "staging", "user1");
  expect(mockAddTarget).toHaveBeenCalledWith(1, "staging", "user1");
});

test("removeTarget removes a user", async () => {
  mockRemoveTarget.mockResolvedValueOnce(undefined);
  await flagRepo.removeTarget(1, "staging", "user1");
  expect(mockRemoveTarget).toHaveBeenCalledWith(1, "staging", "user1");
});

test("getTargetingList returns list of users", async () => {
  mockGetTargetingList.mockResolvedValueOnce(["user1", "user2"]);
  const list = await flagRepo.getTargetingList(1, "staging");
  expect(list).toEqual(["user1", "user2"]);
});

test("isUserTargeted returns true for targeted user", async () => {
  mockIsUserTargeted.mockResolvedValueOnce(true);
  const result = await flagRepo.isUserTargeted(1, "staging", "user1");
  expect(result).toBe(true);
});

test("isUserTargeted returns false for non‑targeted user", async () => {
  mockIsUserTargeted.mockResolvedValueOnce(false);
  const result = await flagRepo.isUserTargeted(1, "staging", "unknown");
  expect(result).toBe(false);
});
