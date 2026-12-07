const baseUrl = (process.env.VITE_API_BASE_URL || 'https://hospital-optimization-backend-api-gateway.onrender.com').replace(/\/$/, '');
const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:5174';

async function check(name, input, init) {
  const response = await fetch(input, init);
  const text = await response.text();
  console.log(`${name}: ${response.status} ${response.statusText}`);
  if (text) console.log(text.slice(0, 500));
  if (!response.ok && response.status !== 204 && response.status !== 401) {
    process.exitCode = 1;
  }
}

console.log(`Node: ${process.version}`);
console.log(`API: ${baseUrl}`);
console.log(`Origin: ${origin}`);

await check('health', `${baseUrl}/health`);
await check('dashboard', `${baseUrl}/api/v1/dashboard`, {
  headers: { Origin: origin }
});
await check('auth preflight', `${baseUrl}/api/v1/auth/login`, {
  method: 'OPTIONS',
  headers: {
    Origin: origin,
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'content-type,authorization'
  }
});
