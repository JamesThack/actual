import type { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { ConfigurationPage } from './page-models/configuration-page';
import { MobileNavigation } from './page-models/mobile-navigation';
import { MobileTransactionEntryPage } from './page-models/mobile-transaction-entry-page';

test.describe('Mobile Accounts', () => {
  let page: Page;
  let navigation: MobileNavigation;
  let configurationPage: ConfigurationPage;

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage();
    navigation = new MobileNavigation(page);
    configurationPage = new ConfigurationPage(page);

    await page.setViewportSize({
      width: 350,
      height: 600,
    });
    await page.goto('/');
    await configurationPage.createTestFile();
  });

  test.afterEach(async () => {
    await page?.close();
  });

  test('opens the accounts page and asserts on balances', async () => {
    const accountsPage = await navigation.goToAccountsPage();
    await accountsPage.waitFor();

    const account = await accountsPage.getNthAccount(1);

    await expect(account.name).toHaveText('Ally Savings');
    await expect(account.balance).toHaveText('7,653.00');
    await expect(page).toMatchThemeScreenshots();
  });

  test('opens individual account page and checks that filtering is working', async () => {
    const accountsPage = await navigation.goToAccountsPage();
    await accountsPage.waitFor();

    const accountPage = await accountsPage.openNthAccount(0);
    await accountPage.waitFor();

    await expect(accountPage.heading).toHaveText('Bank of America');
    await expect(accountPage.transactionList).toBeVisible();
    expect(await accountPage.getBalance()).toBeGreaterThan(0);
    await expect(accountPage.noTransactionsMessage).not.toBeVisible();
    await expect(page).toMatchThemeScreenshots();

    await accountPage.searchByText('nothing should be found');
    await expect(accountPage.noTransactionsMessage).toBeVisible();
    await expect(accountPage.transactions).toHaveCount(0);
    await expect(page).toMatchThemeScreenshots();

    await accountPage.clearSearch();
    await expect(accountPage.transactions).not.toHaveCount(0);

    await accountPage.searchByText('Kroger');
    await expect(accountPage.transactions).not.toHaveCount(0);
    await expect(page).toMatchThemeScreenshots();
  });

  test('keeps the search after opening a transaction and going back', async () => {
    const accountsPage = await navigation.goToAccountsPage();
    await accountsPage.waitFor();

    const accountPage = await accountsPage.openNthAccount(0);
    await accountPage.waitFor();

    await accountPage.searchByText('Kroger');
    await expect(page).toHaveURL(/[?&]search=Kroger/);
    // Wait for the filtered list; unfiltered, the first rows are schedules.
    await expect(accountPage.transactions.first()).toContainText('Kroger');
    const searchedCount = await accountPage.transactions.count();

    await accountPage.transactions.first().click();
    const transactionPage = new MobileTransactionEntryPage(page);
    await transactionPage.waitFor();

    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await accountPage.waitFor();

    await expect(accountPage.searchBox).toHaveValue('Kroger');
    await expect(page).toHaveURL(/[?&]search=Kroger/);
    await expect(accountPage.transactions).toHaveCount(searchedCount);
  });

  test('filters transactions and keeps the filter after going back', async () => {
    const accountsPage = await navigation.goToAccountsPage();
    await accountsPage.waitFor();

    const accountPage = await accountsPage.openNthAccount(0);
    await accountPage.waitFor();

    // Applying without touching the starter filter adds nothing.
    await accountPage.filterButton.click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Apply' })
      .click();
    await expect(accountPage.removeFilterButtons).toHaveCount(0);

    await accountPage.filterByPayee('Kroger');
    await expect(accountPage.removeFilterButtons).toHaveCount(1);
    await expect(
      page.getByRole('button', { name: 'payee is Kroger' }),
    ).toBeVisible();
    await expect(accountPage.transactions).not.toHaveCount(0);
    await expect(
      accountPage.transactions.filter({ hasNotText: 'Kroger' }),
    ).toHaveCount(0);

    await accountPage.transactions.first().click();
    await new MobileTransactionEntryPage(page).waitFor();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await accountPage.waitFor();

    await expect(
      page.getByRole('button', { name: 'payee is Kroger' }),
    ).toBeVisible();
    await expect(
      accountPage.transactions.filter({ hasNotText: 'Kroger' }),
    ).toHaveCount(0);

    await accountPage.removeFilterButtons.first().click();
    await expect(accountPage.removeFilterButtons).toHaveCount(0);
    await expect(
      accountPage.transactions.filter({ hasNotText: 'Kroger' }),
    ).not.toHaveCount(0);
  });

  test('selects the last search result while the selection bar is shown', async () => {
    const accountsPage = await navigation.goToAccountsPage();
    await accountsPage.waitFor();

    const accountPage = await accountsPage.openNthAccount(0);
    await accountPage.waitFor();

    await accountPage.searchByText('Kroger');
    // Wait until only search results are listed, so the long press does not
    // land on a row that is about to be replaced.
    await expect(
      accountPage.transactions.filter({ hasNotText: 'Kroger' }),
    ).toHaveCount(0);

    await accountPage.longPressTransaction(accountPage.transactions.first());
    await expect(accountPage.selectedCount).toHaveText(
      '1 transaction selected',
    );

    await accountPage.scrollToEndOfList();
    // Forced so the click lands on whatever is on top at the row's centre:
    // the selection bar must not cover the last row.
    await accountPage.transactions.last().click({ force: true });
    await expect(accountPage.selectedCount).toHaveText(
      '2 transactions selected',
    );
  });

  test('reconciles an account', async () => {
    const accountsPage = await navigation.goToAccountsPage();
    await accountsPage.waitFor();

    const accountPage = await accountsPage.openNthAccount(0);
    await accountPage.waitFor();

    await accountPage.startReconciliation('200.00');
    await expect(accountPage.reconcilingBannerDifference).toBeVisible();
    await expect(page).toMatchThemeScreenshots();

    await accountPage.createReconciliationTransaction();
    await expect(accountPage.reconcilingBannerAllReconciled).toBeVisible();
    await expect(page).toMatchThemeScreenshots();

    await accountPage.unclearFirstTransaction();
    await expect(accountPage.reconcilingBannerDifference).toBeVisible();

    await accountPage.clearFirstTransaction();
    await expect(accountPage.reconcilingBannerAllReconciled).toBeVisible();

    await accountPage.lockTransactions();
    await expect(accountPage.reconcilingBanner).not.toBeVisible();

    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(accountsPage.accountList).toBeVisible();
  });
});
