import http from "k6/http";
import { check, sleep } from "k6";
import { parseHTML } from "k6/html";

export const options = {
  scenarios: {
    register_scenario: {
      executor: "ramping-vus",
      startVUs: 0,
      exec: "registerUser",
      stages: [
        { duration: "10s", target: 5 },
        { duration: "1m", target: 5 },
        { duration: "10s", target: 0 },
      ],
    },
  },
};

const BASE_URL = "http://localhost:5000";

export function registerUser() {
  let getPage = http.get(`${BASE_URL}/register`);
  let doc = parseHTML(getPage.body);
  let token = doc.find('input[name="__RequestVerificationToken"]')
                 .first()
                 .attr("value");

  check(token, {
    "Token existed": (t) => t !== undefined && t !== null,
  });

  const gender = __VU % 2 === 0 ? "M" : "F";
  const firstName = `Hoan_${__VU}_${__ITER}`;
  const lastName = `Dinh_${__VU}_${__ITER}`;
  const email = `HoanDinh_${__VU}_${__ITER}@gmail.com`;
  const password = "HoanDinh@2805";

  const payload = {
    "__RequestVerificationToken": token,
    "Gender": gender,
    "FirstName": firstName,
    "LastName": lastName,
    "Email": email,
    "Company": "NashTech",
    "Password": password,
    "ConfirmPassword": password,
  };

  const params = {
    headers: { 
      "Content-Type": "application/x-www-form-urlencoded"
    },
  };

  let res = http.post(`${BASE_URL}/register`, payload, params);

  check(res, {
    "Registered successfully": (r) => r.status === 200 || r.status === 302,
  });

  sleep(1);
}
