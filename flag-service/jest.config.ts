export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },
  modulePathIgnorePatterns: [
    '<rootDir>/../flag-sdk',
    '<rootDir>/../flag-admin-ui',
  ],
};
