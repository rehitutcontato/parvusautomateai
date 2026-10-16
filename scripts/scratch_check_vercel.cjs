const https = require('https');

https.get('https://parvusautomateai2.vercel.app', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const scripts = data.match(/src="[^"]+"/g);
    console.log('Scripts found:', scripts);
  });
}).on('error', err => {
  console.error('Error:', err);
});
