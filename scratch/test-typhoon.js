const fs = require('fs');
const path = require('path');

function getApiKey() {
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (!fs.existsSync(envPath)) return null;
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/TYPHOON_API_KEY=["']?(.*?)["']?(\r|\n|$)/);
    return match ? match[1].trim() : null;
  } catch (err) {
    return null;
  }
}

async function testTyphoon() {
  const apiKey = getApiKey();
  if (!apiKey) return;

  console.log('Testing with key (stripped):', apiKey.slice(0, 8));
  
  try {
    const res = await fetch('https://api.opentyphoon.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'typhoon-v2.5-30b-a3b-instruct',
        messages: [{ role: 'user', content: 'Say hello in Thai' }],
        max_tokens: 50,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      console.log('Success!', data.choices[0].message.content);
    } else {
      const err = await res.text();
      console.error('API Error:', res.status, err);
    }
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

testTyphoon();
