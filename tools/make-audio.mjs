import fs from 'node:fs';
import path from 'node:path';

const dir = 'C:/Users/RISHAV GARG/Projects/_hacks/gbgm-hack/assets/audio';
fs.mkdirSync(dir, { recursive: true });

const tracks = {
  splash: 'GBGM हैक मोड लोड हो रहा है। सिस्टम स्कैन शुरू।',
  login: 'लॉगिन करें और हैक मोड चालू करें।',
  register: 'नए नंबर से रजिस्टर करें। इन्वाइट कोड चार एक छह चार चार आठ दो।',
  deposit: 'डिपॉज़िट करें। तीन सौ रुपये से हैक अनलॉक होगा।',
  home: 'स्वागत है GBGM हैक मोड में।',
  'balance-up': 'बैलेंस बढ़ गया। हैक मोड अनलॉक हो गया। अब प्रेडिक्शन देखें।',
};

for (const [name, text] of Object.entries(tracks)) {
  const url = 'https://translate.google.com/translate_tts?ie=UTF-8&q=' +
    encodeURIComponent(text) + '&tl=hi&client=tw-ob';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 3000) throw new Error(`${name}: too small ${buf.length}`);
  fs.writeFileSync(path.join(dir, `${name}.mp3`), buf);
  console.log(`${name}.mp3 : ${buf.length} bytes`);
}
