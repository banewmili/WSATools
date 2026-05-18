# 🎬 AI Rough Cut - Fixed Version (Ready for Premiere Pro)

## ✅ Masalah Sebelumnya Diperbaiki

Versi ini sudah diperbaiki dengan **struktur folder yang benar** sesuai standar Adobe CEP:

```
panel-fixed/                    ← Nama folder = Extension ID
├── CSXS/
│   └── manifest.xml            ← WAJIB di folder CSXS
├── index.html                  ← File utama panel
├── main.js                     ← Logic panel UI
├── styles.css                  ← Styling
├── js/
│   └── CSInterface.js          ← Adobe CSInterface library
└── jsx/
    └── hostscript.jsx          ← ExtendScript untuk komunikasi dengan Premiere
```

## 📥 Cara Download

### Metode 1: Copy Base64 String (Recommended)

1. **Copy seluruh isi file** `download_panel_fixed.txt` dari server:
   ```bash
   cat /workspace/download_panel_fixed.txt
   ```
   
2. **Simpan di komputer Anda** sebagai `download_panel_fixed.txt`

3. **Convert kembali ke .tar.gz**:
   
   **Windows (PowerShell):**
   ```powershell
   $content = Get-Content download_panel_fixed.txt -Raw
   $bytes = [System.Convert]::FromBase64String($content)
   Set-Content -Path panel-fixed.tar.gz -Value $bytes -Encoding Byte
   tar -xzf panel-fixed.tar.gz
   ```
   
   **Mac/Linux:**
   ```bash
   base64 -d download_panel_fixed.txt > panel-fixed.tar.gz
   tar -xzf panel-fixed.tar.gz
   ```

### Metode 2: Manual Copy Structure

Jika metode base64 sulit, copy manual struktur folder dari `/workspace/premiere-ai-roughcut/panel-fixed/` ke komputer Anda.

---

## 🚀 Instalasi di Premiere Pro

### Step 1: Pindahkan Folder

Pindahkan folder **`panel-fixed`** ke direktori CEP extensions:

**Windows:**
```
C:\Users\[USERNAME]\AppData\Roaming\Adobe\CEP\extensions\panel-fixed
```

**Mac:**
```
/Users/[USERNAME]/Library/Application Support/Adobe/CEP/extensions/panel-fixed
```

> ⚠️ **PENTING:** Nama folder harus sama persis dengan Extension ID di manifest.xml (`com.premiereai.roughcut.panel`). Jika tidak sama, rename folder menjadi `com.premiereai.roughcut.panel`.

### Step 2: Enable Unsigned Extensions

Karena ini development extension, Anda perlu mengaktifkan mode debug:

**Windows:**
1. Buka Registry Editor (`regedit`)
2. Navigasi ke: `HKEY_CURRENT_USER\Software\Adobe\CSXS.14` (atau versi lain: CSXS.13, CSXS.12, dll)
3. Klik kanan → New → String Value
4. Nama: `PlayerDebugMode`
5. Value: `1`

**Mac:**
```bash
defaults write com.adobe.CSXS.14 PlayerDebugMode 1
```

> 💡 Ganti `14` dengan versi Premiere Anda:
> - Premiere Pro 2024: CSXS.14
> - Premiere Pro 2023: CSXS.13
> - Premiere Pro 2022: CSXS.12
> - Premiere Pro 2021: CSXS.11
> - Premiere Pro 2020: CSXS.10

### Step 3: Restart Premiere Pro

1. Tutup Adobe Premiere Pro sepenuhnya
2. Buka kembali Premiere Pro
3. Pergi ke menu: **Window** → **Extensions** → **AI Rough Cut**

---

## 🔍 Troubleshooting

### Panel Tidak Muncul di Menu Extensions?

1. **Cek struktur folder:**
   ```
   extensions/panel-fixed/
   ├── CSXS/manifest.xml  ← Harus ada!
   ├── index.html
   └── ...
   ```

2. **Cek nama folder vs manifest.xml:**
   - Buka `CSXS/manifest.xml`
   - Cari: `<Extension Id="com.premiereai.roughcut.panel"`
   - Nama folder harus sama dengan ID tersebut

3. **Cek Console Error:**
   - Di Windows: Tekan `Ctrl + Shift + F12`
   - Di Mac: Tekan `Cmd + Shift + F12`
   - Lihat error message yang muncul

4. **Restart CEP Service:**
   - Tutup Premiere Pro
   - Kill process `CEPHtmlEngine.exe` (Windows) atau `Adobe CEF Helper` (Mac)
   - Buka Premiere Pro lagi

### Panel Muncul Tapi Blank/Error?

1. Buka Developer Tools di panel (biasanya via registry hack atau debug mode)
2. Cek console untuk JavaScript errors
3. Pastikan semua file (.js, .css) ter-load dengan benar

---

## 📋 Fitur Versi Ini

✅ Multi-provider AI (Gemini, OpenAI, Grok, Qwen)  
✅ 31+ Preset prompts untuk berbagai jenis konten  
✅ Duration optimizer dengan 4 modes (Safe, Balanced, Aggressive, Story-Preserve)  
✅ Preview segmen sebelum apply  
✅ Auto-duplicate sequence untuk keamanan  
✅ Toast notifications & loading states  
✅ Dark theme Adobe-style  

---

## 🆘 Butuh Bantuan Lebih?

Jika masih ada masalah:
1. Screenshot error dari console (`Ctrl/Cmd + Shift + F12`)
2. Cek log CEP di:
   - Windows: `%appdata%\Adobe\CEP\logs\`
   - Mac: `~/Library/Logs/CEP/`
3. Paste error message untuk diagnosa lebih lanjut

---

**Version:** 1.0.0 (Fixed)  
**Build Date:** 2024  
**Compatibility:** Premiere Pro CC 2020 - 2024+
