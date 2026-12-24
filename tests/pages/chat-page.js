// Page object for the Northbank chat page.
export class ChatPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.input = page.getByTestId('chat-input');
    this.sendButton = page.getByTestId('send-button');
    this.userMessages = page.getByTestId('user-message');
    this.botMessages = page.getByTestId('bot-message');
  }

  async goto() {
    await this.page.goto('/');
  }

  async send(message) {
    await this.input.fill(message);
    await this.sendButton.click();
  }

  /** Waits for the latest bot message to stop showing the "..." placeholder, then returns its text. */
  async lastReply() {
    const last = this.botMessages.last();
    await last.waitFor();
    await this.page.waitForFunction(
      () => {
        const els = document.querySelectorAll('[data-testid="bot-message"]');
        const text = els[els.length - 1]?.textContent ?? '';
        return text.length > 0 && !text.endsWith('...');
      },
      undefined,
      { timeout: 30_000 },
    );
    return (await last.textContent()).replace(/^Assistant:\s*/, '');
  }

  /** Convenience: send a message and return the reply text. */
async ask(message) {
  const [res] = await Promise.all([
    this.page.waitForResponse('**/api/chat'),
    this.send(message),
  ]);
  if (res.status() !== 200) throw new Error(`Model call failed: ${res.status()}`);
  return this.lastReply();
}
}
