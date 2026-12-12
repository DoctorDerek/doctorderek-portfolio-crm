import { test as base, expect, type Page } from "@playwright/test"
import createPreviewTest from "doctorderek-cicd/playwright"

export async function openSeededCrm(page: Page) {
  const response = await page.goto("/")
  expect(response?.status(), "CRM document status").toBe(200)
  await expectSeededContacts(page)
}

export async function expectSeededContacts(page: Page) {
  await expect(page.getByRole("status")).toHaveText("Showing 6 of 6 contacts")
}

export default createPreviewTest(base)
