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
import { FileUploadPage } from '../pages/advanced/FileUploadPage';
import { FileDownloadPage } from '../pages/advanced/FileDownloadPage';
import { ApiPlaygroundPage } from '../pages/advanced/ApiPlaygroundPage';
import { NetworkMockingPage } from '../pages/advanced/NetworkMockingPage';
import { UsersApi } from '../api/UsersApi';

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
  // Advanced
  fileUploadPage: FileUploadPage;
  fileDownloadPage: FileDownloadPage;
  apiPlaygroundPage: ApiPlaygroundPage;
  networkMockingPage: NetworkMockingPage;
}

interface ApiClients {
  /** Users API client; every user created through it is deleted after the test, pass or fail. */
  usersApi: UsersApi;
}

/** Builds a fixture that wraps the test's `page` in the given page object. */
const pageObject =
  <T>(PageObject: new (page: Page) => T) =>
  async ({ page }: { page: Page }, use: (po: T) => Promise<void>) => {
    await use(new PageObject(page));
  };

export const test = base.extend<PageObjects & ApiClients>({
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
  fileUploadPage: pageObject(FileUploadPage),
  fileDownloadPage: pageObject(FileDownloadPage),
  apiPlaygroundPage: pageObject(ApiPlaygroundPage),
  networkMockingPage: pageObject(NetworkMockingPage),

  usersApi: async ({ request }, use) => {
    const usersApi = new UsersApi(request);
    await use(usersApi);
    // Teardown runs even when the test failed.
    await usersApi.cleanup();
  },
});

export { expect } from '@playwright/test';
