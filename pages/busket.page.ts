import { Page, Locator } from "@playwright/test";

export class BusketPage {
  readonly firstProductItem: Locator;
  readonly secondProductItem: Locator;
  readonly firstItemPrice: Locator;
  readonly secondItemPrice: Locator;
  readonly totalValue: Locator;
  readonly checkoutBtn: Locator;
  readonly removeFirstItemBtn: Locator;
  readonly addFirstItemBtn: Locator;
  readonly totalCount: Locator;

  constructor(readonly page: Page) {
    this.firstProductItem = page.locator('[id="cart-item-name-6"]');
    this.secondProductItem = page.locator('[id="cart-item-name-5"]');
    this.firstItemPrice = page.locator('[id="cart-item-price-6"]');
    this.secondItemPrice = page.locator('[id="cart-item-price-5"]');
    this.totalValue = page.locator('[id="cart-total"]');
    this.checkoutBtn = page.locator('[id="cart-checkout-button"]');
    this.removeFirstItemBtn = page.locator('[id="cart-item-decrease-6"]');
    this.addFirstItemBtn = page.locator('[id="cart-item-increase-6"]');

    this.totalCount = page.locator('[id="cart-total"]');
  }

  async goToCheckout(): Promise<void> {
    await this.checkoutBtn.click();
    await this.page.waitForURL("/checkout");
  }
}
