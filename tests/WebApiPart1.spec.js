import test, { expect, request } from "@playwright/test";

const userData = {
  userEmail: "rajumn1712@gmail.com",
  userPassword: "Iamking@00",
};

const orderData = {
  orders: [{ country: "Cuba", productOrderedId: "6960eac0c941646b7a8b3e68" }],
};

let token;
let orderId;

test.beforeAll(async () => {
  const apiContext = await request.newContext();
  const loginResponse = await apiContext.post(
    "https://rahulshettyacademy.com/api/ecom/auth/login",
    {
      data: userData,
    },
  );
  expect(loginResponse.ok()).toBeTruthy();
  const loginResponseJson = await loginResponse.json();
  console.log(loginResponseJson.token);
  token = loginResponseJson.token;

  const orderResponse = await apiContext.post(
    "https://rahulshettyacademy.com/api/ecom/order/create-order",
    {
      data: orderData,
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  const orderResponseJson = await orderResponse.json();
  console.log(orderResponseJson);
  orderId = orderResponseJson.orders[0];
});

test("Client App Plawright test", async ({ page }) => {
  await page.addInitScript((token) => {
    window.localStorage.setItem("token", token);
  }, token);
  await page.goto("https://rahulshettyacademy.com/client/");
  await page.locator("button[routerlink*='myorders']").click();
  await page.locator("tbody").waitFor();
  const rows = page.locator("tbody tr");
  const count1 = await rows.count();
  for (let i = 0; i < count1; ++i) {
    const rowOrderId = await rows.nth(i).locator("th").textContent();
    if (orderId.includes(rowOrderId)) {
      await rows.nth(i).locator("button").first().click();
      break;
    }
  }
  const orderIdDetails = await page.locator(".col-text").textContent();
  await page.pause();
  expect(orderId.includes(orderIdDetails)).toBeTruthy();
});
