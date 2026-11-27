import { test, expect } from "@playwright/test";
import { newUser1 } from "../data/testData";
import { cardData } from "../data/testData";
import {
  BusketPage,
  CatalogPage,
  CheckoutPage,
  LoginPage,
  MyAccountPage,
  RegisterPage,
} from "../pages";
import { SelectedProducts } from "../data/types";

test.setTimeout(60000);

test.describe("E2E order flow", () => {
  test.beforeAll(async () => {
    console.log("beforeAll: prepare test data");
    console.log("beforeAll: generate users");
    console.log("beforeAll: ready");
  });

  test.beforeEach(async () => {
    console.log("beforeEach: preconditions");
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      console.log("afterEach: testFailed: ${testInfo.title}");
      await page.screenshot({
        path: "test-results/${testInfo.title} - failed.png}",
        fullPage: true,
      });
    }
  });

  test.afterAll(async () => {
    console.log("afterAll: delete test data");
    console.log("afterAll: delete users");
    console.log("afterAll: ready");
  });

  test("Create user,login, order 2 items, payment", async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const loginPage = new LoginPage(page);
    const catalogPage = new CatalogPage(page);
    const checkoutPage = new CheckoutPage(page);
    const myAccountPage = new MyAccountPage(page);
    const busketPage = new BusketPage(page);

    let items: SelectedProducts;

    await test.step("Open login page", async () => {
      await registerPage.openLoginPage();
    });

    await test.step("Register new user", async () => {
      await registerPage.fillRegistrationForm(newUser1);
    });

    await test.step("Login with created user", async () => {
      await loginPage.login(newUser1.email, newUser1.password);
    });

    await test.step("Select 2 items", async () => {
      items = await catalogPage.selectProduct();
    });

    await test.step("Verify busket counter (visible, qty)", async () => {
      await expect(catalogPage.basketCount).toBeVisible();
      await expect(catalogPage.basketCount).toHaveText("2", { timeout: 3000 });
    });

    await test.step("Go to busket", async () => {
      await catalogPage.goToBasket();
    });

    await test.step("Verify products details in busket", async () => {
      await expect(busketPage.firstProductItem).toHaveText(
        items.secondProduct.name,
      );
      await expect(busketPage.secondProductItem).toHaveText(
        items.firstProduct.name,
      );
      await expect(busketPage.firstItemPrice).toHaveText(
        items.secondProduct.price,
      );
      await expect(busketPage.secondItemPrice).toHaveText(
        items.firstProduct.price,
      );
    });

    await test.step("Verify total price", async () => {
      const firstPrice = parsePrice(
        await busketPage.firstItemPrice.innerText(),
      );
      const secondPrice = parsePrice(
        await busketPage.secondItemPrice.innerText(),
      );
      const expectedBasketTotal = firstPrice + secondPrice;

      const basketTotal = parsePrice(await busketPage.totalValue.innerText());

      expect(basketTotal).toBeCloseTo(expectedBasketTotal, 2);
    });

    await test.step("Go to Checkout page", async () => {
      await busketPage.goToCheckout();
    });

    await test.step("Fill payment data and submit payment", async () => {
      await checkoutPage.fillPaymentData(
        cardData.cardNumberField,
        cardData.expireDate,
        cardData.cvvCode,
      );
    });

    await test.step("Verify successful order", async () => {
      await expect(checkoutPage.successOrder).toBeVisible({ timeout: 10_000 });
      await expect(checkoutPage.page).toHaveURL("/checkout");
    });

    await test.step("Go to 'My account' page", async () => {
      await checkoutPage.goToMyAccount();
      await expect(page).toHaveURL("/account");
    });

    await test.step("Verify total amount in 'My account' page", async () => {
      const expectedOrderTotal =
        parsePrice(items.firstProduct.price) +
        parsePrice(items.secondProduct.price);
      const orderTotalText = await myAccountPage.totalAmountField.innerText();
      expect(parsePrice(orderTotalText)).toBeCloseTo(expectedOrderTotal, 2);
    });

    await test.step("Verify items list", async () => {
      await expect(myAccountPage.items.first()).toBeVisible();
      await expect(myAccountPage.items.last()).toBeVisible();
      await expect(myAccountPage.logoutBtn).toBeEnabled();
    });

    await test.step("Logut", async () => {
      await myAccountPage.logout();
      await expect(page).toHaveURL("/login");
      await expect(loginPage.loginButton).toBeVisible();
    });
  });
});

function parsePrice(price: string): number {
  const match = price.match(
    /\$\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?![\d.])/,
  );

  if (!match) {
    throw new Error(`Invalid price: "${price}"`);
  }

  return Number(match[1].replace(/,/g, ""));
}
