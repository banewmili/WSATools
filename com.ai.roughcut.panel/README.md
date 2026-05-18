# Premiere AI Rough Cut Extension

Extension Premiere Pro untuk auto rough cut berbasis AI dengan dukungan multi-provider (Gemini, OpenAI, Grok, Qwen).

## Arsitektur 3 Lapis

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Panel UI      │────▶│ Premiere Bridge  │────▶│ AI Orchestrator │
│  (CEP/UXP)      │◀────│  (Local Service) │◀────│  + Rough Cut    │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │  Storage & Logs  │
                        └──────────────────┘
```

## Struktur Folder

```
premiere-ai-roughcut/
├── panel-ui/              # Panel CEP/UXP untuk Premiere Pro
│   ├── src/
│   │   ├── index.html     # Main panel UI
│   │   ├── styles.css     # Styling
│   │   └── main.js        # Panel logic
│   └── manifest.xml       # CEP manifest
├── premiere-bridge/       # Bridge service untuk komunikasi dengan Premiere
│   └── src/
│       ├── bridge.js      # Read sequence, apply cuts
│       └── sequencer.js   # Sequence manipulation
├── ai-orchestrator/       # Adapter pattern untuk multi-provider AI
│   └── src/
│       ├── orchestrator.js
│       └── providers/
│           ├── BaseProvider.js
│           ├── GeminiProvider.js
│           ├── OpenAIProvider.js
│           ├── GrokProvider.js
│           └── QwenProvider.js
├── roughcut-engine/       # Core logic: scoring, optimizer, cut planner
│   └── src/
│       ├── optimizer.js   # Duration target optimizer
│       ├── scorer.js      # Segment importance scorer
│       └── planner.js     # Cut plan generator
├── storage-logs/          # Presets, history, debug logs
│   └── data/
│       ├── presets.json
│       └── history.json
└── README.md
```

## Flow Kerja

1. **Input**: User pilih sequence, provider, API key, prompt, target durasi
2. **Analyze**: Bridge baca transcript, clip boundary, marker, metadata
3. **Score**: AI beri skor penting per segmen
4. **Optimize**: Engine pilih kombinasi segmen yang memenuhi target durasi
5. **Preview**: Tampilkan segmen keep/cut dengan estimasi durasi
6. **Apply**: Create duplicate sequence, apply cut plan, export report

## Mode Auto-Cut

- **Safe Mode**: Hanya potong filler, silence, retake, pengulangan, off-topic
- **Balanced Mode**: Ringkas isi tanpa merusak alur utama
- **Aggressive Mode**: Fokus capai target durasi secepat mungkin
- **Story-Preserve Mode**: Pertahankan hook, context, payoff; trim bagian tengah

## Preset Prompts

Library berisi **31+ preset prompts** yang siap pakai untuk berbagai jenis konten. Setiap preset sudah dikonfigurasi dengan:
- **Prompt spesifik** untuk AI analyzer
- **Rules configuration** (keep markers, remove silence, preserve order, dll)
- **Target duration ratio** (berapa persen dari durasi asli)
- **Mode rekomendasi** (safe/balanced/aggressive)
- **Tags** untuk pencarian cepat

### Kategori Preset

| Kategori | Icon | Jumlah Preset | Deskripsi |
|----------|------|---------------|-----------|
| Interview & Talk Show | 🎙️ | 3 | Interview, podcast, talk show dengan multi-speaker |
| Vlog & Personal Content | 📹 | 3 | YouTube vlogs, travel content, personal storytelling |
| News & Documentary | 📰 | 3 | News packages, reports, documentary content |
| Educational & Tutorial | 📚 | 3 | Online courses, tutorials, educational content |
| Corporate & Business | 💼 | 3 | Corporate communications, meetings, presentations |
| Creative Content | 🎬 | 3 | Short films, comedy sketches, music videos |
| Social Media | 📱 | 4 | TikTok, YouTube Shorts, Instagram Reels, LinkedIn |
| Live Streaming | 🎥 | 3 | Stream highlights, webinar on-demand, podcast live |
| Special Modes | ⚡ | 3 | Ultra-safe, maximum compression, accessibility |
| Custom Slots | 🔧 | 3 | Slot kosong untuk custom presets user |

### Daftar Lengkap Preset

#### 🎙️ Interview & Talk Show
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `interview-clean` | Clean Interview | Balanced | 75% | Remove filler, keep Q&A flow |
| `interview-highlights` | Best Moments | Aggressive | 40% | Extract viral soundbites |
| `interview-deep` | Deep Dive Preserved | Safe | 90% | Archive-quality complete cut |

#### 📹 Vlog & Personal Content
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `vlog-pacing` | Fast-Paced Vlog | Aggressive | 50% | Dynamic YouTube style |
| `vlog-story` | Storytelling Vlog | Balanced | 65% | Narrative arc preservation |
| `vlog-travel` | Travel Montage | Aggressive | 45% | Visual-driven, music sync |

#### 📰 News & Documentary
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `news-package` | TV News Package | Balanced | 60% | Broadcast-ready AP style |
| `docu-narrative` | Documentary Narrative | Safe | 80% | Longform storytelling |
| `news-social` | Social Media News | Aggressive | 30% | Viral clip under 60s |

#### 📚 Educational & Tutorial
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `tutorial-step` | Step-by-Step Tutorial | Safe | 85% | Clear instructional flow |
| `lecture-condense` | Lecture Condensed | Balanced | 60% | Study-friendly summary |
| `course-promo` | Course Preview/Trailer | Aggressive | 25% | Marketing teaser 60-90s |

#### 💼 Corporate & Business
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `meeting-exec` | Executive Meeting Summary | Balanced | 50% | Decisions & action items |
| `presentation-polish` | Presentation Polish | Safe | 80% | External-ready recording |
| `training-compliance` | Compliance Training | Safe | 70% | Mandatory training concise |

#### 🎬 Creative Content
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `short-film` | Short Film Scene | Balanced | 70% | Narrative pacing |
| `comedy-sketch` | Comedy Sketch | Aggressive | 55% | Punchline timing |
| `music-video` | Music Video Rough | Aggressive | 50% | Beat-sync friendly |

#### 📱 Social Media
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `tiktok-hook` | TikTok Hook First | Aggressive | 35% | 2-second hook, under 45s |
| `youtube-shorts` | YouTube Shorts | Aggressive | 40% | Vertical 60s max |
| `instagram-reel` | Instagram Reel | Aggressive | 45% | Trending audio friendly |
| `linkedin-professional` | LinkedIn Professional | Balanced | 65% | B-roll heavy, captions |

#### 🎥 Live Streaming
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `stream-highlights` | Stream Highlights | Aggressive | 30% | Best moments compilation |
| `webinar-ondemand` | Webinar On-Demand | Balanced | 60% | Remove Q&A, keep content |
| `podcast-live` | Podcast Live Cut | Balanced | 55% | Multi-platform ready |

#### ⚡ Special Modes
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `ultra-safe` | Ultra Safe Cut | Safe | 95% | Minimal changes only |
| `maximum-compression` | Maximum Compression | Aggressive | 20% | Shortest possible version |
| `accessibility-first` | Accessibility First | Safe | 85% | Clear speech, captions friendly |

#### 🔧 Custom Slots
| ID | Name | Mode | Target Ratio | Use Case |
|----|------|------|--------------|----------|
| `custom-1` | Custom Preset 1 | Configurable | User-defined | User slot 1 |
| `custom-2` | Custom Preset 2 | Configurable | User-defined | User slot 2 |
| `custom-3` | Custom Preset 3 | Configurable | User-defined | User slot 3 |

### Cara Menggunakan Preset

#### Di Panel UI
1. Buka dropdown **Preset Library** di panel
2. Pilih kategori (misal: "Interview & Talk Show")
3. Pilih preset (misal: "Clean Interview")
4. Prompt, rules, dan target duration akan terisi otomatis
5. Adjust manual jika perlu, lalu klik **Analyze**

#### Via Code (Preset Manager)
```javascript
const PresetManager = require('./storage-logs/src/preset-manager');

// Load semua preset
const allPresets = PresetManager.getAll();

// Filter by category
const interviewPresets = PresetManager.getByCategory('interview');

// Get specific preset
const cleanInterview = PresetManager.getById('interview-clean');

// Search by tags
const viralPresets = PresetManager.searchByTag('viral');

// Save custom preset
PresetManager.saveCustom({
  id: 'my-custom-vlog',
  name: 'My Vlog Style',
  category: 'custom-1',
  mode: 'balanced',
  prompt: 'Custom prompt here...',
  rules: { ... },
  targetDurationRatio: 0.6,
  tags: ['vlog', 'custom']
});
```

### Struktur Data Preset

```json
{
  "id": "interview-clean",
  "name": "Clean Interview",
  "category": "interview",
  "mode": "balanced",
  "prompt": "Analyze this interview transcript...",
  "rules": {
    "keepMarkers": true,
    "keepSpeakers": "all",
    "removeSilence": true,
    "removeFiller": true,
    "preserveOrder": true,
    "minSegmentDuration": 3,
    "maxGapBetweenQA": 2
  },
  "targetDurationRatio": 0.75,
  "tags": ["interview", "podcast", "clean", "professional"]
}
```

### File Lokasi

- **Library Utama**: `storage-logs/data/presets.json` (31 presets)
- **Preset Manager**: `storage-logs/src/preset-manager.js`
- **UI Integration**: `panel-ui/src/main.js` (preset dropdown & auto-fill)

### Menambah Preset Baru

1. Edit `storage-logs/data/presets.json`
2. Tambahkan object preset baru ke array kategori yang sesuai
3. Atau gunakan slot `custom-1`, `custom-2`, `custom-3` untuk preset user
4. Restart panel untuk load preset baru

### Best Practices Memilih Preset

| Konten Anda | Preset Rekomendasi | Alasan |
|-------------|-------------------|--------|
| Interview podcast 60 menit | `interview-clean` atau `interview-deep` | Maintain conversation flow |
| Vlog traveling 30 menit | `vlog-story` atau `vlog-travel` | Story arc atau visual montage |
| News package 10 menit | `news-package` | Broadcast standard |
| Tutorial 45 menit | `tutorial-step` | Keep all steps intact |
| Meeting 2 jam | `meeting-exec` | Extract decisions only |
| TikTok dari video panjang | `tiktok-hook` atau `news-social` | Hook-first, under 60s |
| Highlight reel | `interview-highlights` atau `stream-highlights` | Best moments only |

## Roadmap

### MVP 1
- [ ] Input API key manual
- [ ] Satu prompt utama
- [ ] Ambil transcript + clip timing
- [ ] Preview segmen keep/cut
- [ ] Apply ke duplicated sequence

### V2
- [ ] Multi-provider fallback
- [ ] Prompt preset per jenis konten (talk show, interview, vlog, news)
- [ ] Hybrid transcript + shot change analysis
- [ ] Confidence score, undo pack, report alasan pemotongan

## JSON Schema

### Request ke AI Provider

```json
{
  "projectGoal": "string",
  "targetDuration": "number (seconds)",
  "tolerance": "number (seconds)",
  "segments": [
    {
      "id": "string",
      "start": "number (seconds)",
      "end": "number (seconds)",
      "duration": "number (seconds)",
      "speaker": "string",
      "text": "string",
      "shotType": "string",
      "hasMarker": "boolean",
      "markerType": "string|null"
    }
  ],
  "rules": {
    "keepMarkers": "boolean",
    "keepSpeakers": "string[]",
    "removeSilence": "boolean",
    "removeFiller": "boolean",
    "preserveOrder": "boolean",
    "minClipDuration": "number",
    "maxClipDuration": "number"
  },
  "userPrompt": "string",
  "mode": "safe|balanced|aggressive|story-preserve"
}
```

### Response dari AI Provider

```json
{
  "selectedSegmentIds": ["string"],
  "trimInstructions": [
    {
      "segmentId": "string",
      "trimStart": "number (seconds)",
      "trimEnd": "number (seconds)",
      "reason": "string"
    }
  ],
  "summaryReason": "string",
  "estimatedDuration": "number (seconds)",
  "confidence": "number (0-1)",
  "warnings": ["string"]
}
```

## Segment Data Structure

Setiap segmen memiliki struktur:

```javascript
{
  id: "seg_001",
  start: 0.0,        // Start time in seconds
  end: 5.23,         // End time in seconds
  duration: 5.23,    // Duration in seconds
  speaker: "Host",   // Speaker name/label
  text: "Hello...",  // Transcript text
  shotType: "medium", // Shot type if available
  importanceScore: 0.85, // AI-assigned importance
  mustKeep: false,   // Forced keep (e.g., has marker)
  canTrim: true,     // Can be trimmed at edges
  reason: ""         // Reason for keep/cut decision
}
```

## Instalasi

### CEP Version (Compatible with Premiere Pro 2020-2024)

1. Copy folder `panel-ui` ke:
   - **Windows**: `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\`
   - **Mac**: `/Library/Application Support/Adobe/CEP/extensions/`

2. Enable unsigned extensions:
   - **Windows**: Regedit `HKEY_CURRENT_USER\Software\Adobe\CSXS.11` → `PlayerDebugMode` = `1`
   - **Mac**: Terminal `defaults write com.adobe.CSXS.11 PlayerDebugMode 1`

3. Restart Premiere Pro
4. Menu: `Window` → `Extensions` → `AI Rough Cut`

### UXP Version (Premiere Pro 2025+)

Coming soon...

## Development

```bash
# Install dependencies
npm install

# Run bridge service
npm run bridge

# Run panel in dev mode
npm run panel:dev

# Build for production
npm run build

# Run tests
npm test
```

## Quick Start

### 1. Build the Extension
```bash
./build.sh
```

This will:
- Validate all required files
- Create build directory with installation files
- Generate INSTALL.md with detailed instructions
- Run validation tests

### 2. Install in Premiere Pro

#### Windows
```powershell
# Copy panel-ui to CEP extensions folder
xcopy /E /I "build\panel-ui" "%APPDATA%\Adobe\CEP\extensions\"
```

#### macOS
```bash
# Copy panel-ui to CEP extensions folder
cp -r build/panel-ui ~/Library/Application\ Support/Adobe/CEP/extensions/
```

### 3. Enable Debug Mode

#### Windows (Registry)
```reg
[HKEY_CURRENT_USER\Software\Adobe\CSXS.11]
"PlayerDebugMode"="1"
```

#### macOS (Terminal)
```bash
defaults write com.adobe.CSXS.11 PlayerDebugMode 1
```

### 4. Launch in Premiere Pro
1. Restart Premiere Pro
2. Go to **Window** → **Extensions** → **AI Rough Cut**
3. Enter your API key (Gemini, OpenAI, Grok, or Qwen)
4. Select a sequence and click **Analyze**

## Testing

The extension includes built-in mock data for testing without Premiere Pro:

```bash
# Run automated tests
npm test

# Test output shows:
# ✓ All required files present
# ✓ Manifest validation passed
# ✓ Presets loaded successfully
```

## File Structure

Complete file listing:
- **panel-ui/** - CEP panel interface (HTML/CSS/JS)
- **premiere-bridge/** - Bridge between panel and Premiere (ExtendScript + JS)
- **ai-orchestrator/** - Multi-provider AI adapter system
- **roughcut-engine/** - Duration optimization engine
- **storage-logs/** - Prompt presets library (31+ presets)
- **build/** - Generated build output with installation guide

## Download

Pre-packaged release available as:
- `premiere-ai-roughcut-v1.0.0.tar.gz` - Source code archive

## Troubleshooting

### Panel doesn't appear in Premiere
1. Verify PlayerDebugMode is set correctly
2. Check that panel-ui folder is in the correct CEP extensions directory
3. Restart Premiere Pro completely
4. Check Window → Extensions menu for "AI Rough Cut"

### API connection fails
1. Verify API key is correct (no extra spaces)
2. Check internet connection
3. Try a different AI provider
4. Check firewall/proxy settings

### Analysis returns no results
1. Ensure sequence has transcript or clips
2. Try a simpler prompt first
3. Check target duration is reasonable
4. Review debug logs in storage-logs/

## Contributing

Contributions welcome! Areas for improvement:
- Additional AI providers
- More preset prompts
- UXP version for Premiere Pro 2025+
- Enhanced transcript extraction
- Batch processing support

## License

MIT
