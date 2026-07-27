export default {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  modulePathIgnorePatterns: [
    "<rootDir>/../flag-service",
    "<rootDir>/../flag-admin-ui",
  ],
};
