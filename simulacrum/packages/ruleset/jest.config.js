import BaseConfig from '../../../bessemer/jest.base.mjs'

/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  ...BaseConfig,
  moduleNameMapper: {
    '^@simulacrum/ruleset$': '<rootDir>/src/index',
    '^@simulacrum/ruleset/(.*)$': '<rootDir>/src/$1',
    '^@bessemer/([^/]*)$': '<rootDir>/../../../bessemer/$1/src/index',
    '^@bessemer/([^/]*)/(.*)$': '<rootDir>/../../../bessemer/$1/src/$2',
  },
  transformIgnorePatterns: ['/node_modules/(?!(lodash-es|marked)/.*)'],
}
