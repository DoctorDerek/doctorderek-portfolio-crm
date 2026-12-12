import { expect } from "@playwright/test"
import test, { expectSeededContacts, openSeededCrm } from "./fixtures"

test("creates updates deletes and resets local contacts", async ({ page }) => {
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  await openSeededCrm(page)

  await page.getByRole("button", { name: "+ Add Contact" }).click()
  await expect(
    page.getByText("Create Phone Book Entry", { exact: true }),
  ).toBeVisible()
  const email = "mapachito@example.com"
  await page.getByLabel("Email Address").fill(email)
  await page.getByLabel("First Name").fill("Mapachito")
  await page.getByLabel("Last Name").fill("Austin")
  await page.getByLabel("Date of Birth - Month").fill("07")
  await page.getByLabel("Date of Birth - Day").fill("11")
  await page.getByLabel("Date of Birth - Year").fill("1980")
  await page.getByLabel("Phone Number").fill("555-867-5309")
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await expect(
    page.getByRole("region", { name: "Review and Submit" }),
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Edit Mapachito Austin" }),
  ).toHaveCount(0)
  await page.getByRole("button", { name: "Submit", exact: true }).click()

  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByText("Contact created.")).toBeVisible()
  await expect(
    page.getByText("Mapachito Austin", { exact: true }),
  ).toBeVisible()
  await expect(page.getByRole("status")).toHaveText("Showing 7 of 7 contacts")

  const search = page.getByRole("searchbox", { name: "Search contacts" })
  await search.fill(email)
  await expect(page.getByRole("status")).toHaveText("Showing 1 of 7 contacts")
  await page.getByRole("button", { name: "Edit Mapachito Austin" }).click()
  const editDialog = page.getByRole("dialog", {
    name: "Update Phone Book Entry",
  })
  await expect(
    editDialog.getByRole("region", { name: "Contact information" }),
  ).toBeVisible()
  const firstName = editDialog.getByLabel("First Name")
  await expect(firstName).toHaveValue("Mapachito")
  await firstName.fill("Mapachote")
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await expect(
    page.getByRole("region", { name: "Review and Submit" }),
  ).toBeVisible()
  await page.getByRole("button", { name: "Submit", exact: true }).click()

  await expect(editDialog).toHaveCount(0)
  await expect(page.getByText("Contact updated.")).toBeVisible()
  await expect(
    page.getByText("Mapachote Austin", { exact: true }),
  ).toBeVisible()

  await page.getByRole("button", { name: /Delete Mapachote Austin/ }).click()
  const deleteDialog = page.getByRole("dialog", {
    name: "Delete Phone Book Entry",
  })
  await expect(deleteDialog).toHaveAccessibleDescription(
    "This will permanently delete Mapachote Austin from your contacts.",
  )
  await deleteDialog
    .getByRole("button", { name: "Delete contact", exact: true })
    .click()

  await expect(deleteDialog).toHaveCount(0)
  await expect(page.getByText("Contact deleted.")).toBeVisible()
  await expect(page.getByText("Mapachote Austin", { exact: true })).toBeHidden()
  await expect(page.getByRole("status")).toHaveText("Showing 0 of 6 contacts")
  await search.clear()
  await expectSeededContacts(page)

  await page
    .getByRole("button", {
      name: "Reset contacts to the demonstration contacts",
    })
    .click()
  await expect(page.getByText("Reset Contacts", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Submit", exact: true }).click()

  await expect(page.getByText("Contacts reset.")).toBeVisible()
  await expectSeededContacts(page)
  expect(pageErrors).toEqual([])
})
