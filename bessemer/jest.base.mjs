/** @type {import('jest').Config} */
export default {
  testEnvironment: 'node',
  passWithNoTests: true,
  moduleNameMapper: {
    '^@bessemer/([^/]*)$': '<rootDir>/../$1/src/index',
    '^@bessemer/([^/]*)/(.*)$': '<rootDir>/../$1/src/$2',
  },
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { presets: ['next/babel'] }],
  },
  transformIgnorePatterns: ['/node_modules/(?!(lodash-es|marked|rsc-env|happy-dom)/.*)'],
}
