// utils/exportEncryptedHtml.ts
import { db } from "@/db/dexieDB";
import { blobToDataUrl } from "./blobToDataUrl.ts";

// helpers for base64
function arrayBufferToBase64(buffer: ArrayBuffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
function base64ToArrayBuffer(base64: string) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export async function exportEncryptedHtml(promptForPassword = true) {
  const entries = await db.journalEntries.toArray();
  const entriesWithData = await Promise.all(entries.map(async (e) => ({
    ...e,
    audio_blob: e.audio_blob ? await blobToDataUrl(e.audio_blob) : null,
  })));

  const json = JSON.stringify(entriesWithData);

  // ask user for password (or you can pass it as param)
  const password = promptForPassword ? window.prompt("Enter a password to encrypt the export (remember it!)") : null;
  if (!password) {
    alert("Export cancelled — password required.");
    return;
  }

  // derive key & encrypt using WebCrypto
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );

  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(json));

  const packaged = {
    salt: arrayBufferToBase64(salt.buffer),
    iv: arrayBufferToBase64(iv.buffer),
    ciphertext: arrayBufferToBase64(encrypted)
  };

  const html = buildEncryptedViewerHtml(packaged);
  downloadFile(html, `journal_export_enc_${new Date().toISOString()}.html`, "text/html");
}

function buildEncryptedViewerHtml({ salt, iv, ciphertext }: { salt: string; iv: string; ciphertext: string }) {
  // This HTML will prompt for the password, derive the key, decrypt and render
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8"/>
<title>Journal Export (Encrypted)</title>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body{font-family:Inter,system-ui,Segoe UI,Arial;padding:18px;background:#0f172a;color:#e6eef8}
  .box{max-width:900px;margin:0 auto}
  .entry{background:#fff;color:#0f172a;border-radius:8px;padding:12px;margin:12px 0}
  .meta{font-size:12px;color:#475569;margin-bottom:8px}
  audio{width:100%}
  input{padding:8px;border-radius:6px;border:1px solid #94a3b8}
  button{padding:8px 12px;border-radius:6px;border:0;background:#06b6d4;color:#fff}
</style>
</head>
<body>
<div class="box">
  <h1>Journal Export (Encrypted)</h1>
  <p>This file is password-protected. Enter the password to unlock entries locally in your browser.</p>

  <div id="unlock">
    <input id="pw" type="password" placeholder="Password" />
    <button id="btn">Unlock</button>
    <div id="msg" style="color:salmon;margin-top:8px"></div>
  </div>

  <div id="app" style="display:none"></div>
</div>

<script>
(async function(){
  const salt_b64 = "${salt}";
  const iv_b64 = "${iv}";
  const ct_b64 = "${ciphertext}";
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  document.getElementById('btn').addEventListener('click', tryUnlock);
  document.getElementById('pw').addEventListener('keydown', (e) => { if(e.key==='Enter') tryUnlock(); });

  async function tryUnlock(){
    const pw = document.getElementById('pw').value;
    if(!pw){ document.getElementById('msg').textContent = 'Enter password'; return; }
    document.getElementById('msg').textContent = 'Trying...';

    try {
      const key = await deriveKey(pw, salt_b64);
      const decrypted = await decryptData(key, iv_b64, ct_b64);
      render(JSON.parse(decrypted));
      document.getElementById('unlock').style.display = 'none';
      document.getElementById('app').style.display = 'block';
    } catch (err) {
      console.error(err);
      document.getElementById('msg').textContent = 'Wrong password or corrupted file.';
    }
  }

  async function deriveKey(password, saltB64) {
    const salt = base64ToArrayBuffer(saltB64);
    const pwUtf8 = enc.encode(password);
    const baseKey = await crypto.subtle.importKey('raw', pwUtf8, 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name:'PBKDF2', salt, iterations:150000, hash:'SHA-256' },
      baseKey,
      { name:'AES-GCM', length:256 },
      false,
      ['decrypt']
    );
  }

  async function decryptData(key, ivB64, ctB64) {
    const iv = base64ToArrayBuffer(ivB64);
    const ct = base64ToArrayBuffer(ctB64);
    const plainBuf = await crypto.subtle.decrypt({ name:'AES-GCM', iv: new Uint8Array(iv) }, key, ct);
    return dec.decode(plainBuf);
  }

  function render(entries){
    const app = document.getElementById('app');
    if(!entries || !entries.length){ app.innerHTML = '<p>No entries</p>'; return; }
    for(const e of entries){
      const w = document.createElement('div');
      w.className = 'entry';
      w.innerHTML = \`
        <div class="meta">\${new Date(e.created_at).toLocaleString()}</div>
        <div style="font-weight:600">\${escapeHtml(e.conversation_starter || '—')}</div>
        \${e.mood ? '<div class="meta">Mood: ' + escapeHtml(e.mood) + '</div>' : ''}
        \${e.transcript ? '<p><strong>Transcript</strong><br/><pre>' + escapeHtml(e.transcript) + '</pre></p>' : ''}
        \${(e.key_points && e.key_points.length) ? '<p><strong>Key points</strong><br/>' + e.key_points.map(p=>'<div>- '+escapeHtml(p)+'</div>').join('') + '</p>' : ''}
        \${e.audio_blob ? '<p><strong>Audio</strong><br/><audio controls src="'+e.audio_blob+'"></audio></p>' : ''}
      \`;
      app.appendChild(w);
    }
  }

  function escapeHtml(s){ return String(s || '').replace(/[&<>"']/g, (m)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;', "'":'&#39;'}[m]) ) }

  function base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i=0;i<len;i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }
})();
</script>
</body>
</html>
`;
}

function downloadFile(content: string, filename: string, mime = "application/octet-stream") {
  const blob = new Blob([content], { type: mime + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
