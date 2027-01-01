import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  // 설치된 Chrome을 사용한다
  use: { channel: 'chrome', locale: 'ko-KR' },
});
