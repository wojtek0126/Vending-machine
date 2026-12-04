import { expect, test as base, type Page } from "@playwright/test";
import { seedState } from "../../src/data/seed";
import type { DemoState } from "../../src/domain/types";

type AppFixtures = {
  seededPage: (state?: DemoState) => Promise<Page>;
};

export const test = base.extend<AppFixtures>({
  seededPage: async ({ page }, use) => {
    await use(async (state = structuredClone(seedState)) => {
      await page.addInitScript((fixture) => {
        window.localStorage.clear();
        window.localStorage.setItem("fieldkit-demo-state-v1", JSON.stringify(fixture));
      }, state);
      await page.goto("/");
      return page;
    });
  },
});

export { expect };
