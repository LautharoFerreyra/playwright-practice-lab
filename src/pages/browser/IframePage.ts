import type { FrameLocator, Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/**
 * `/frames/iframe` — two iframes: an inline `srcdoc` form and a widget loaded by URL.
 * Each frame is a separate document: locators must enter the frame first.
 */
export class IframePage extends BasePage {
  protected readonly path = '/frames/iframe';

  /** The `<iframe>` elements themselves (attributes, visibility). */
  readonly embeddedFormFrameElement: Locator;
  readonly newsletterFrameElement: Locator;

  /** The documents inside them (content). */
  readonly embeddedForm: FrameLocator;
  readonly newsletter: FrameLocator;

  readonly embeddedNameInput: Locator;
  readonly embeddedSubmitButton: Locator;
  readonly embeddedResult: Locator;

  readonly newsletterEmailInput: Locator;
  readonly weeklyDigestCheckbox: Locator;
  readonly subscribeButton: Locator;
  readonly newsletterConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.embeddedFormFrameElement = this.main.getByTitle('Embedded Form');
    this.newsletterFrameElement = this.main.getByTitle('Newsletter signup');
    this.embeddedForm = this.embeddedFormFrameElement.contentFrame();
    this.newsletter = this.newsletterFrameElement.contentFrame();

    this.embeddedNameInput = this.embeddedForm.getByLabel('Name');
    this.embeddedSubmitButton = this.embeddedForm.getByRole('button', { name: 'Submit' });
    this.embeddedResult = this.embeddedForm.getByRole('status');

    this.newsletterEmailInput = this.newsletter.getByLabel('Email');
    this.weeklyDigestCheckbox = this.newsletter.getByLabel('Weekly digest');
    this.subscribeButton = this.newsletter.getByRole('button', { name: 'Subscribe' });
    this.newsletterConfirmation = this.newsletter.getByText(/^Subscribed /);
  }
}
