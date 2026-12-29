// The library and the board in WebKitGTK: setup.sh
import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: 'tests', testMatch: /(lib|swap|board)[\w-]*\.spec\.ts$/, fullyParallel: true, timeout: 90_000, expect: { timeout: 15_000 }, reporter: 'list', projects: [{ name: 'webkit', use: { browserName: 'webkit' } }] });
