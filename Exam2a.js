import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,              
  iterations: 5,       
};

export default function () {
  const url = 'https://demoqa.com/register';

  const payload = JSON.stringify({
	  firstname: `Hoan_${__VU}_${__ITER}`,
	  lastname: `Dinh_${__VU}_${__ITER}`,
    userName: `HoanDinh_${__VU}_${__ITER}`,
    password: 'HoanDinh@2805',
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const res = http.post(url, payload, params);

  check(res, {
    'Registered unsuccessfully': (r) => r.status >= 400,
  });

  sleep(1);
}
