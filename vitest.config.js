import { neraConfig } from '@nera-static/test-utils/vitest'

export default neraConfig({
    // the fixture variants are built once, with the real CLI, before the test files
    globalSetup: ['test/global-setup.js'],
    // clean-build.test.js builds, checks and validates the 34-page fixture
    // once more, which takes longer than the default 5 s
    testTimeout: 60000,
})
