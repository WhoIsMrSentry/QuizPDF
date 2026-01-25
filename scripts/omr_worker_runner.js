// Simple runner to invoke server OMR worker route locally for testing
// Usage: node scripts/omr_worker_runner.js <image_url>
// Requires: node-fetch, dotenv (install with `npm i node-fetch dotenv`)

require('dotenv').config();
const fetch = require('node-fetch');

const imageUrl = process.argv[2];
if (!imageUrl) {
  console.error('Usage: node scripts/omr_worker_runner.js <image_url>');
  process.exit(1);
}

(async () => {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const resp = await fetch(`${apiUrl}/api/omr/worker`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl }),
    });
    const json = await resp.json();
    console.log('Worker response:', json);
  } catch (err) {
    console.error(err);
  }
})();
