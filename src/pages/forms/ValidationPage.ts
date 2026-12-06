import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** "Registration Form": required fields, an age range, and a server-side email check. */
class RegistrationForm {
  readonly form: Locator;
  readonly emailInput: Locator;
  readonly ageInput: Locator;
  readonly submitButton: Locator;
  readonly errors: Locator;
  /** Success box is rendered next to (not inside) the form. */
  readonly result: Locator;

  constructor(main: Locator) {
    this.form = main.getByRole('form', { name: 'Registration Form' });
    this.emailInput = this.form.getByLabel('Email');
    this.ageInput = this.form.getByLabel('Age');
    this.submitButton = this.form.getByRole('button', { name: 'Create account' });
    this.errors = this.form.getByRole('alert');
    this.result = main.getByTestId('validation-result');
  }

  async submit(data: { email: string; age: string }): Promise<void> {
    await this.emailInput.fill(data.email);
    await this.ageInput.fill(data.age);
    await this.submitButton.click();
  }
}

/** "Sign-up with live checks": username checked on blur, password rules updated as you type. */
class SignUpForm {
  readonly form: Locator;
  readonly usernameInput: Locator;
  readonly usernameHint: Locator;
  readonly passwordInput: Locator;
  readonly passwordRules: Locator;
  readonly confirmPasswordInput: Locator;
  readonly submitButton: Locator;
  readonly welcomeMessage: Locator;

  constructor(main: Locator) {
    this.form = main.getByRole('form', { name: 'Sign-up with live checks' });
    this.usernameInput = this.form.getByLabel('Username');
    // The hint is linked to the input with aria-describedby; it has no role or test id of its own.
    this.usernameHint = this.form.getByText(/is (already taken|available)\.$/);
    // `exact` — otherwise "Password" also matches "Confirm password".
    this.passwordInput = this.form.getByLabel('Password', { exact: true });
    this.passwordRules = this.form.getByRole('listitem');
    this.confirmPasswordInput = this.form.getByLabel('Confirm password');
    this.submitButton = this.form.getByRole('button', { name: 'Sign up' });
    this.welcomeMessage = main.getByText(/^Welcome, /);
  }

  /** Types a username and leaves the field, which triggers the availability check. */
  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.usernameInput.blur();
  }

  passwordRule(rule: string): Locator {
    return this.passwordRules.filter({ hasText: rule });
  }
}

/** "Browser validation": native constraint validation (required, minlength, min/max, type=url). */
class TeamForm {
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly sizeInput: Locator;
  readonly websiteInput: Locator;
  readonly submitButton: Locator;
  readonly result: Locator;

  constructor(main: Locator) {
    this.form = main.getByRole('form', { name: 'Browser validation' });
    this.nameInput = this.form.getByLabel('Team name');
    this.sizeInput = this.form.getByLabel('Team size');
    this.websiteInput = this.form.getByLabel('Website (optional)');
    this.submitButton = this.form.getByRole('button', { name: 'Create team' });
    this.result = main.getByText(/^Team .+ created$/);
  }
}

/** `/forms/validation` — three independent forms, each modelled as a component. */
export class ValidationPage extends BasePage {
  protected readonly path = '/forms/validation';

  readonly registration: RegistrationForm;
  readonly signUp: SignUpForm;
  readonly team: TeamForm;

  constructor(page: Page) {
    super(page);
    this.registration = new RegistrationForm(this.main);
    this.signUp = new SignUpForm(this.main);
    this.team = new TeamForm(this.main);
  }
}
