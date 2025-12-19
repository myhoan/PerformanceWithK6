import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    login_create_logout: {
      executor: 'constant-arrival-rate',
      rate: 5,              
      timeUnit: '1s',
      duration: '30s',
      preAllocatedVUs: 10,  
      maxVUs: 10,
    },
  },
};

export default function () {
  /* -------- LOGIN -------- */
  const loginRes = http.post(
    'https://demoqa.com/Account/v1/Login',
    JSON.stringify({
      userName: 'HoanDinh2805',     
      password: 'HoanDinh@2805',
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  check(loginRes, {
    'login success': (r) => r.status === 200,
  });

  const token = loginRes.json('token');
  const userId = loginRes.json('userId');

  /* -------- CREATE NEW RECORD -------- */
  const createRes = http.post(
    'https://demoqa.com/BookStore/v1/Books',
    JSON.stringify({
      userId: userId,
      collectionOfIsbns: [
        { isbn: '9781449325862' },
      ],
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );

  check(createRes, {
    'create record successfully': (r) => r.status >= 200,
  });

  /* -------- LOGOUT -------- */
  const logoutRes = http.del(
    'https://demoqa.com/Account/v1/Logout',
    null,
    { 
	    headers: { Authorization: `Bearer ${token}`,
    }
  });

  check(logoutRes, {
    'logout success': (r) => r.status >= 200,
  });

  sleep(1);
}
