import { test } from '@playwright/test';
import { LoginPage, RegisterPage } from '../pages';
import { newUser1 } from '../data/testData';

test('setup: login and save storageState', async({page, context}) => {
  const registerPage = new RegisterPage(page);
  const loginPage = new LoginPage(page);

  await test.step("Open login page", async () => {
    await registerPage.openLoginPage();
  });

  await test.step("Register new user", async () => {
    await registerPage.fillRegistrationForm(newUser1);
  });

  await test.step("Login with created user", async () => {
    await loginPage.login(newUser1.email, newUser1.password);
  });

  await test.step("save storageState", async () => {
    await context.storageState({ path: "data/storageState.json" });
  });
})
