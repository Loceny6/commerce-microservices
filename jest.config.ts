module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  compilerOptions: {
    rootDir: "src",
    outDir: "dist",
  },
  include: ["src"],
  testMatch: ['**/tests/**/*.test.ts'],
  moduleDirectories: ['node_modules', '<rootDir>'],
  testPathIgnorePatterns: ['/tests/api/']
};
