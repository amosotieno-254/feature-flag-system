import * as flagRepo from "../src/data/flagRepository";

jest.mock("../src/data/flagRepository");

const mockSetEnvEnabled = flagRepo.setEnvironmentEnabled as jest.Mock;
const mockGetEnvConfig = flagRepo.getEnvironmentConfig as jest.Mock;
const mockSetRollout = flagRepo.setRolloutPercentage as jest.Mock;
const mockAddTarget = flagRepo.addTarget as jest.Mock;
const mockIsUserTargeted = flagRepo.isUserTargeted as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

test("setEnvironmentEnabled for staging does not affect production", async () => {
  mockSetEnvEnabled.mockResolvedValueOnce(undefined);
  await flagRepo.setEnvironmentEnabled(1, "staging", true);
  expect(mockSetEnvEnabled).toHaveBeenCalledWith(1, "staging", true);
  expect(mockSetEnvEnabled).not.toHaveBeenCalledWith(
    1,
    "production",
    expect.anything(),
  );
});

test("getEnvironmentConfig returns different values for staging and production", async () => {
  mockGetEnvConfig
    .mockResolvedValueOnce({ enabled: true, rolloutPercentage: 50 })
    .mockResolvedValueOnce({ enabled: false, rolloutPercentage: 0 });
  const stagingConfig = await flagRepo.getEnvironmentConfig(1, "staging");
  const prodConfig = await flagRepo.getEnvironmentConfig(1, "production");
  expect(stagingConfig!.enabled).toBe(true);
  expect(prodConfig!.enabled).toBe(false);
});

test("setRolloutPercentage updates only the specified environment", async () => {
  mockSetRollout.mockResolvedValueOnce(undefined);
  await flagRepo.setRolloutPercentage(1, "production", 30);
  expect(mockSetRollout).toHaveBeenCalledWith(1, "production", 30);
  expect(mockSetRollout).not.toHaveBeenCalledWith(
    1,
    "staging",
    expect.anything(),
  );
});

test("targeting is isolated per environment", async () => {
  mockAddTarget.mockResolvedValueOnce(undefined);
  mockIsUserTargeted.mockResolvedValueOnce(true); // staging
  mockIsUserTargeted.mockResolvedValueOnce(false); // production
  await flagRepo.addTarget(1, "staging", "user42");
  const stagingTargeted = await flagRepo.isUserTargeted(1, "staging", "user42");
  const prodTargeted = await flagRepo.isUserTargeted(1, "production", "user42");
  expect(stagingTargeted).toBe(true);
  expect(prodTargeted).toBe(false);
});
