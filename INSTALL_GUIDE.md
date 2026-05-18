# 📥 Download & Install Premiere AI Rough Cut Extension

## ✅ File Siap Download

File extension sudah di-build dengan struktur folder yang benar dan siap untuk di-install di Adobe Premiere Pro.

---

## 🎯 Metode 1: Download Langsung (Recommended)

### Langkah 1: Copy File Base64
File base64 tersedia di: `/workspace/download_base64_new.txt`

Jalankan perintah ini untuk melihat isi file:
```bash
cat /workspace/download_base64_new.txt
```

**Copy SELURUH output** dan simpan sebagai file `download_base64_new.txt` di komputer Anda.

### Langkah 2: Convert ke File .tar.gz

**Windows (PowerShell):**
```powershell
$content = Get-Content download_base64_new.txt -Raw
$bytes = [System.Convert]::FromBase64String($content)
Set-Content -Path "com.ai.roughcut.panel-v1.0.0.tar.gz" -Value $bytes -Encoding Byte
tar -xzf com.ai.roughcut.panel-v1.0.0.tar.gz
```

**Windows (Git Bash/WSL):**
```bash
base64 -d download_base64_new.txt | tar -xzf
```

**Mac/Linux:**
```bash
base64 -d download_base64_new.txt | tar -xzf
```

### Langkah 3: Install ke Premiere Pro

Setelah ekstrak, Anda akan mendapat folder `com.ai.roughcut.panel`.

**Windows:**
```
C:\Users\[USERNAME]\AppData\Roaming\Adobe\CEP\extensions\com.ai.roughcut.panel
```

**Mac:**
```
/Users/[USERNAME]/Library/Application Support/Adobe/CEP/extensions/com.ai.roughcut.panel
```

### Langkah 4: Enable Unsigned Extensions

**Windows (Registry):**
1. Buka `regedit`
2. Navigate ke: `HKEY_CURRENT_USER\Software\Adobe\CSXS.14`
3. Buat String Value baru: `PlayerDebugMode` = `1`
4. Restart Premiere Pro

**Mac (Terminal):**
```bash
defaults write com.adobe.CSXS.14 PlayerDebugMode 1
```
Restart Premiere Pro.

### Langkah 5: Buka Extension

Di Premiere Pro: **Window** → **Extensions** → **AI Rough Cut**

---

## 🎯 Metode 2: Manual Copy Structure

Jika metode base64 terlalu rumit, copy manual struktur folder berikut:

```
com.ai.roughcut.panel/
├── CSXS/
│   └── manifest.xml
├── js/
│   └── CSInterface.js
├── jsx/
│   └── hostscript.jsx
├── core/
│   ├── BaseProvider.js
│   ├── GeminiProvider.js
│   ├── GrokProvider.js
│   ├── OpenAIProvider.js
│   ├── QwenProvider.js
│   ├── orchestrator.js
│   ├── optimizer.js
│   ├── preset-manager.js
│   └── presets.json
├── index.html
├── main.js
├── styles.css
├── README.md
└── package.json
```

**Lokasi file source di workspace:**
- Semua file ada di `/workspace/com.ai.roughcut.panel/`
- Copy seluruh folder ke direktori CEP extensions sesuai OS Anda.

---

## 🔍 Troubleshooting

### Extension tidak muncul di Premiere Pro?

1. **Cek nama folder**: Harus sama persis dengan `<Id>` di `manifest.xml`
   - ID di manifest: `com.ai.roughcut.panel`
   - Nama folder harus: `com.ai.roughcut.panel`

2. **Cek lokasi folder**: Pastikan di folder `extensions`, bukan `CEP` root

3. **Cek PlayerDebugMode**: Pastikan sudah di-set ke `1`

4. **Restart CEP Service**:
   - Windows: Kill process `CEPHtmlEngine.exe` di Task Manager
   - Mac: `killall CEPHtmlEngine`

5. **Cek Console Error**: Tekan `Ctrl+Shift+F12` (Win) atau `Cmd+Shift+F12` (Mac)

### Extension muncul tapi blank/error?

1. Buka Developer Console (`Ctrl+Shift+F12`)
2. Cek error messages di tab Console
3. Pastikan semua path file di `index.html` benar

---

## 📋 Struktur Folder Final

```
com.ai.roughcut.panel/          ← Nama folder = Extension ID
├── CSXS/
│   └── manifest.xml            ← WAJIB di folder CSXS
├── js/
│   └── CSInterface.js          ← Adobe library
├── jsx/
│   └── hostscript.jsx          ← ExtendScript untuk Premiere
├── core/                       ← AI & Engine modules
│   ├── orchestrator.js
│   ├── BaseProvider.js
│   ├── GeminiProvider.js
│   ├── OpenAIProvider.js
│   ├── GrokProvider.js
│   ├── QwenProvider.js
│   ├── optimizer.js
│   ├── preset-manager.js
│   └── presets.json
├── index.html                  ← UI utama (paths sudah updated)
├── main.js                     ← Panel logic
├── styles.css                  ← Styling
├── README.md                   ← Dokumentasi
└── package.json                ← NPM config
```

---

## ✨ Fitur Lengkap

✅ Multi-provider AI (Gemini/OpenAI/Grok/Qwen)  
✅ 31+ preset prompts untuk berbagai jenis konten  
✅ 4 cut modes (Safe/Balanced/Aggressive/Story-Preserve)  
✅ Duration optimizer dengan tolerance ±  
✅ Preview sebelum apply  
✅ Auto-duplicate sequence (original aman)  
✅ History & logging  
✅ Dark theme Adobe-style  

---

## 🆘 Butuh Bantuan?

Jika masih ada masalah:
1. Cek log error di console CEP
2. Pastikan versi Premiere Pro 2020 atau lebih baru
3. Verifikasi semua file ter-copy dengan benar
4. Restart komputer jika perlu

Selamat mencoba! 🎬
