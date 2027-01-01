import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  // test.only가 남아 있으면 CI를 실패시킨다
  forbidOnly: !!process.env.CI,
  // 설치된 Chrome을 사용한다
  use: { channel: 'chrome', locale: 'ko-KR', trace: 'retain-on-failure' },
});
