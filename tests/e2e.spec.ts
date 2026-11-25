import { test, expect } from "@playwright/test";
import { newUser1 } from "../data/testData";
import { cardData } from "../data/testData";
import { BusketPage, CatalogPage, CheckoutPage, LoginPage, MyAccountPage, RegisterPage } from "../pages";

test.setTimeout(60000);

function parsePrice(price: string): number {
  const match = price.match(
    /\$\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?![\d.])/,
  );

  if (!match) {
    throw new Error(`Invalid price: "${price}"`);
  }

  return Number(match[1].replace(/,/g, ""));
}

test("Create user,login, order 2 items, payment", async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const catalogPage = new CatalogPage(page);
    const checkoutPage = new CheckoutPage(page);
    const myAccountPage = new MyAccountPage(page);
    const busketPage = new BusketPage(page);

    await registerPage.openLoginPage();
    await registerPage.fillRegistrationForm(newUser1);
    await loginPage.login(newUser1.email, newUser1.password);
    const items = await catalogPage.selectProduct();

    await expect(catalogPage.basketCount).toBeVisible();
    await expect(catalogPage.basketCount).toHaveText('2', {timeout: 3000});
    await catalogPage.goToBasket();

    // Check products details
    await expect(busketPage.firstProductItem).toHaveText(items.secondProduct.name);
    await expect(busketPage.secondProductItem).toHaveText(items.firstProduct.name);
    await expect(busketPage.firstItemPrice).toHaveText(items.secondProduct.price);
    await expect(busketPage.secondItemPrice).toHaveText(items.firstProduct.price);

    const firstPrice = parsePrice(await busketPage.firstItemPrice.innerText());
    const secondPrice = parsePrice(await busketPage.secondItemPrice.innerText());
    const expectedBasketTotal = firstPrice + secondPrice;

    const basketTotal = parsePrice(await busketPage.totalValue.innerText());

    expect(basketTotal).toBeCloseTo(expectedBasketTotal, 2);

    await busketPage.goToCheckout();

    await checkoutPage.fillPaymentData(
      cardData.cardNumberField,
      cardData.expireDate,
      cardData.cvvCode,
    );
    await expect(checkoutPage.successOrder).toBeVisible({ timeout: 10_000 });
    await checkoutPage.goToMyAccount();
    await expect(page).toHaveURL('/account');

    const expectedOrderTotal =
      parsePrice(items.firstProduct.price) +
      parsePrice(items.secondProduct.price);
    const orderTotalText = await myAccountPage.totalAmountField.innerText();
    expect(parsePrice(orderTotalText)).toBeCloseTo(expectedOrderTotal, 2);

    await expect(myAccountPage.items.first()).toBeVisible();
    await expect(myAccountPage.items.last()).toBeVisible();
    await expect(myAccountPage.logoutBtn).toBeEnabled();

    await myAccountPage.logout();
    await expect(page).toHaveURL('/login');
    await expect(loginPage.loginButton).toBeVisible();
});

