import http from 'k6/http';
import { sleep, check } from 'k6';
import { parseHTML } from 'k6/html';

export const options = {
  scenarios: {
    browse_and_add_to_cart: {
      executor: 'per-vu-iterations',
      vus: 10,
      iterations: 5,    
      maxDuration: '2m',
    },
  },
};

const BASE_URL = 'http://localhost:5000';
const users = [
  { email: 'HoanDinh_2_0@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_2_1@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_2_2@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_3_1@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_1_0@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_2_3@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_3_2@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_1_1@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_2_4@gmail.com', password: 'HoanDinh@2805' },
  { email: 'HoanDinh_4_1@gmail.com', password: 'HoanDinh@2805' },
];

export default function () {
  const user = users[(__VU - 1) % users.length];

  http.get(`${BASE_URL}/`);
  sleep(1);

  const loginUrl = `${BASE_URL}/login`;
  const loginPage = http.get(loginUrl);
  const loginDoc = parseHTML(loginPage.body);

  const token = loginDoc
    .find('input[name="__RequestVerificationToken"]')
    .first()
    .attr('value');

  check(token, {
    'Login account exists': (t) => t !== null,
  });

  const loginPayload = {
    Email: user.email,
    Password: user.password,
    __RequestVerificationToken: token,
    RememberMe: false,
  };

  const loginRes = http.post(loginUrl, loginPayload, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  const loginSuccess = check(loginRes, {
    'Login successfully': (r) =>
      r.status === 200 || r.status === 302,
  });

  if (!loginSuccess) {
    console.log(`Login unsuccessfully: ${user.email}`);
    return;
  }

  const categoryRes = http.get(`${BASE_URL}/fruit`);
  check(categoryRes, {
    'Category loaded': (r) => r.status === 200,
  });

  const categoryDoc = parseHTML(categoryRes.body);

  const productLinks = categoryDoc
    .find('h2.product-title a')
    .toArray()
    .map((el) => `${BASE_URL}${el.attr('href')}`);

  if (productLinks.length === 0) {
    console.log('No products found in category');
    return;
  }

  const productUrl =
    productLinks[Math.floor(Math.random() * productLinks.length)];

let productRes = http.get(productUrl);
let productDoc = parseHTML(productRes.body);

let productToken = productDoc
  .find('input[name="__RequestVerificationToken"]')
  .first()
  .attr("value");

let productId = productDoc
  .find("article[data-productid]")
  .first()
  .attr("data-productid");

check(productId, { "ProductId exists": id => id });

if (Math.random() < 0.4 && productId && productToken) {
  http.post(
    `${BASE_URL}/addproducttocart/details/${productId}/1`,
    {
      "__RequestVerificationToken": productToken,
      [`addtocart_${productId}.EnteredQuantity`]: 1,
    },
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );
}

sleep(1);

}