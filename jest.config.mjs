import nextJest from 'next/jest.js'

// next/jest configura SWC, CSS e variáveis de ambiente do Next para o Jest.
const createJestConfig = nextJest({ dir: './' })

export default createJestConfig({
    testEnvironment: 'jsdom',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
})
