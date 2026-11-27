import fs from 'node:fs';

const TOKEN = process.env.GH_TOKEN || 'SET_YOUR_TOKEN_HERE';
const REPO = 'iamrishavgarg/gbgm-hack';
const headers = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

// Get release
const rel = await (await fetch(`https://api.github.com/repos/${REPO}/releases/tags/v2.2`, { headers })).json();
console.log(`Release: ${rel.id} - ${rel.name}`);

// Delete old APK assets
const assets = await (await fetch(`https://api.github.com/repos/${REPO}/releases/${rel.id}/assets`, { headers })).json();
for (const a of assets) {
  if (a.name.endsWith('.apk')) {
    console.log(`Deleting: ${a.name} (${a.id})`);
    await fetch(`https://api.github.com/repos/${REPO}/releases/assets/${a.id}`, { method: 'DELETE', headers });
  }
}

// Upload new APK
const apk = fs.readFileSync('C:/Users/RISHAV GARG/Projects/_hacks/gbgm-hack/dist/GBGM-Hack-Winter.apk');
console.log(`Uploading: ${apk.length} bytes`);
const up = await fetch(
  `https://uploads.github.com/repos/${REPO}/releases/${rel.id}/assets?name=GBGM-Hack-Winter-v2.2.apk`,
  {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/vnd.android.package-archive' },
    body: apk,
  }
);
const upJson = await up.json();
console.log(`Uploaded: ${upJson.name} (${upJson.size} bytes)`);
console.log(`URL: ${upJson.browser_download_url}`);
