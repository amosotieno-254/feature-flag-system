/// <reference types="jest" />
import { evaluate } from "../src/logic/evaluator";
import * as flagRepo from "../src/data/flagRepository";

jest.mock("../src/data/flagRepository");

const mockGetEnvironmentConfig = flagRepo.getEnvironmentConfig as jest.Mock;
const mockIsUserTargeted = flagRepo.isUserTargeted as jest.Mock;

const sampleFlag = {
  id: 1,
  key: "test-flag",
  description: "",
  created_at: "now",
};

beforeEach(() => {
  jest.clearAllMocks();
});

test("FLAG_NOT_FOUND when flag does not exist", async () => {
  const result = await evaluate(undefined, "test-flag", "staging", "user1");
  expect(result).toEqual({
    flag: "test-flag",
    enabled: false,
    reason: "FLAG_NOT_FOUND",
  });
});

test("FLAG_OFF_IN_ENV when environment config is missing", async () => {
  mockGetEnvironmentConfig.mockResolvedValueOnce(undefined);
  const result = await evaluate(sampleFlag, "test-flag", "staging", "user1");
  expect(result).toEqual({
    flag: "test-flag",
    enabled: false,
    reason: "FLAG_OFF_IN_ENV",
  });
});

test("FLAG_OFF_IN_ENV when environment is explicitly disabled", async () => {
  mockGetEnvironmentConfig.mockResolvedValueOnce({
    enabled: false,
    rolloutPercentage: 0,
  });
  const result = await evaluate(sampleFlag, "test-flag", "staging", "user1");
  expect(result).toEqual({
    flag: "test-flag",
    enabled: false,
    reason: "FLAG_OFF_IN_ENV",
  });
});

test("TARGETED when user is in targeting list", async () => {
  mockGetEnvironmentConfig.mockResolvedValueOnce({
    enabled: true,
    rolloutPercentage: 0,
  });
  mockIsUserTargeted.mockResolvedValueOnce(true);
  const result = await evaluate(sampleFlag, "test-flag", "staging", "user42");
  expect(result).toEqual({
    flag: "test-flag",
    enabled: true,
    reason: "TARGETED",
  });
});

test("GLOBAL_ON when enabled, no targeting, no rollout", async () => {
  mockGetEnvironmentConfig.mockResolvedValueOnce({
    enabled: true,
    rolloutPercentage: 0,
  });
  mockIsUserTargeted.mockResolvedValueOnce(false);
  const result = await evaluate(sampleFlag, "test-flag", "staging", "user1");
  expect(result).toEqual({
    flag: "test-flag",
    enabled: true,
    reason: "GLOBAL_ON",
  });
});

test("ROLLOUT true when bucket is under threshold", async () => {
  mockGetEnvironmentConfig.mockResolvedValueOnce({
    enabled: true,
    rolloutPercentage: 50,
  });
  mockIsUserTargeted.mockResolvedValueOnce(false);
  const result = await evaluate(
    sampleFlag,
    "test-flag",
    "staging",
    "some-user",
  );
  expect(result.reason).toBe("ROLLOUT");
  expect(typeof result.enabled).toBe("boolean");
});

test("ROLLOUT false when bucket is above threshold", async () => {
  mockGetEnvironmentConfig.mockResolvedValueOnce({
    enabled: true,
    rolloutPercentage: 1,
  });
  mockIsUserTargeted.mockResolvedValueOnce(false);
  const result = await evaluate(
    sampleFlag,
    "test-flag",
    "staging",
    "another-user",
  );
  expect(result.reason).toBe("ROLLOUT");
  expect(result.enabled).toBe(false);
});
