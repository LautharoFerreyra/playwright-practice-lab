import { test as base, type Page } from '@playwright/test';
import { SignInPage } from '../pages/auth/SignInPage';
import { LoginFormPage } from '../pages/auth/LoginFormPage';
import { InputsPage } from '../pages/forms/InputsPage';
import { DropdownPage } from '../pages/forms/DropdownPage';
import { CheckboxesPage } from '../pages/forms/CheckboxesPage';
import { RadioButtonsPage } from '../pages/forms/RadioButtonsPage';
import { ValidationPage } from '../pages/forms/ValidationPage';
import { JavaScriptDialogsPage } from '../pages/browser/JavaScriptDialogsPage';
import { ModalsPage } from '../pages/browser/ModalsPage';
import { WindowsPage } from '../pages/browser/WindowsPage';
import { IframePage } from '../pages/browser/IframePage';
import { AppearDisappearPage } from '../pages/dynamic/AppearDisappearPage';
import { ActionabilityPage } from '../pages/dynamic/ActionabilityPage';
import { ProgressBarPage } from '../pages/dynamic/ProgressBarPage';

/**
 * Page objects available to every test as fixtures:
 *
 *   test('…', async ({ signInPage }) => { await signInPage.goto(); … });
 *
 * Each test gets its own browser context (Playwright default), so page objects never
 * share state between tests. Fixtures are lazy: a page object is only built if a test asks for it.
 */
interface PageObjects {
  // Authentication
  signInPage: SignInPage;
  loginFormPage: LoginFormPage;
  // Forms
  inputsPage: InputsPage;
  dropdownPage: DropdownPage;
  checkboxesPage: CheckboxesPage;
  radioButtonsPage: RadioButtonsPage;
  validationPage: ValidationPage;
  // Browser interactions
  jsDialogsPage: JavaScriptDialogsPage;
  modalsPage: ModalsPage;
  windowsPage: WindowsPage;
  iframePage: IframePage;
  // Dynamic elements
  appearDisappearPage: AppearDisappearPage;
  actionabilityPage: ActionabilityPage;
  progressBarPage: ProgressBarPage;
}

/** Builds a fixture that wraps the test's `page` in the given page object. */
const pageObject =
  <T>(PageObject: new (page: Page) => T) =>
  async ({ page }: { page: Page }, use: (po: T) => Promise<void>) => {
    await use(new PageObject(page));
  };

export const test = base.extend<PageObjects>({
  signInPage: pageObject(SignInPage),
  loginFormPage: pageObject(LoginFormPage),
  inputsPage: pageObject(InputsPage),
  dropdownPage: pageObject(DropdownPage),
  checkboxesPage: pageObject(CheckboxesPage),
  radioButtonsPage: pageObject(RadioButtonsPage),
  validationPage: pageObject(ValidationPage),
  jsDialogsPage: pageObject(JavaScriptDialogsPage),
  modalsPage: pageObject(ModalsPage),
  windowsPage: pageObject(WindowsPage),
  iframePage: pageObject(IframePage),
  appearDisappearPage: pageObject(AppearDisappearPage),
  actionabilityPage: pageObject(ActionabilityPage),
  progressBarPage: pageObject(ProgressBarPage),
});

export { expect } from '@playwright/test';
