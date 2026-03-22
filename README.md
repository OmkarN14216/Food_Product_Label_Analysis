# LabelWise — AI-Powered Food Label Analyzer

> Know exactly what you're eating. Upload any food label and get an instant health score, ingredient breakdown, and plain-English safety analysis — powered by Gemini AI.

![LabelWise](https://img.shields.io/badge/Built%20with-Gemini%202.5%20Flash-4be277?style=flat-square&labelColor=0d1514)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&labelColor=0d1514)
![Node](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&labelColor=0d1514)
![License](https://img.shields.io/badge/License-MIT-white?style=flat-square&labelColor=0d1514)

---

## What is LabelWise?

Most people don't know what's actually in their food. Ingredient lists are long, full of chemical names, and written in tiny print. Open Food Facts is great but relies on user-submitted data that isn't always accurate or complete.

LabelWise solves this by letting you photograph any food product label and getting back a real analysis — not a database lookup, but an AI actually reading and understanding your specific label.

---

## Features

### Core
- **AI Label Reading** — upload a photo of any label, Gemini Vision reads it even if it's messy, curved, or poorly lit
- **Health Score** — overall grade A–E with a 0–100 score based on ingredients, nutrition, and processing level
- **Ingredient Safety** — every ingredient explained in plain English with safe / caution / avoid classification
- **Nutrition Breakdown** — sugar, salt, fat, saturated fat, fibre, protein — all color coded against WHO guidelines
- **Personalized Analysis** — toggle your health conditions (diabetic, hypertensive, celiac, vegan, pregnant, lactose intolerant) and the AI reweights the score for you
- **Barcode Scan** — enter any EAN-13 / UPC barcode to look up products from Open Food Facts

### Smart Two-Image Scanning
Upload both the **front** and **back** of a pack for the full experience:
- Front image → reads brand name, product name, and marketing claims
- Back image → reads ingredients list, nutrition table, allergens
- Both together → enables Label Lies Detector

### Label Lies Detector
Cross-checks the marketing claims on the front of the pack against the actual nutrition data. Catches tactics like:
- "Low Fat" products where fat was replaced with sugar
- "No Added Sugar" where natural sugar is still sky-high  
- "High Protein" claims that don't meet the 20g/100g threshold
- "Natural" and "Multigrain" as meaningless buzzwords
- Missing information they don't want you to notice

### Compare Mode
Scan two products head-to-head. See which wins on overall score, sugar, salt, protein, ingredient quality, processing level, and harmful additives. Includes an AI recommendation on which to buy and why.

### AI Chat
After scanning, open a chat with Gemini that has full context of your product. Ask anything — "is this safe for my kid?", "what does maltodextrin actually do?", "is this good for weight loss?" — and get answers specific to the product you just scanned.

---

## Tech Stack

### Frontend
| Tool | Purpose |
|---|---|
| React 18 + Vite | UI framework and build tool |
| React Router v6 | Client-side routing |
| Tailwind CSS | Utility styling |
| Syne + Manrope + Epilogue | Typography (Google Fonts) |
| Material Symbols | Icons |

### Backend
| Tool | Purpose |
|---|---|
| Node.js + Express | API server |
| Gemini 2.5 Flash | OCR, analysis, chat, Label Lies |
| sharp | Image preprocessing (upscale, contrast, sharpen) |
| multer | Image upload handling |
| axios | Open Food Facts + USDA API calls |

### Free APIs Used
| API | Purpose | Key Required |
|---|---|---|
| Gemini 2.5 Flash | All AI features | Yes (free tier) |
| Open Food Facts | Barcode product lookup | No |
| USDA FoodData Central | Nutrition data | No (DEMO_KEY) |

---

## Project Structure

```
labelwise/
├── backend/
│   ├── controllers/
│   │   ├── analyzeController.js   # Image/barcode analysis pipeline
│   │   ├── chatController.js      # Context-aware AI chat
│   │   ├── compareController.js   # Two-product comparison
│   │   ├── labelLiesController.js # Standalone label lies endpoint
│   │   └── lookupController.js    # Barcode lookup
│   ├── middleware/
│   │   ├── errorHandler.js        # Global Express error handler
│   │   └── rateLimiter.js         # 20 req/min (fits Gemini free tier)
│   ├── routes/
│   │   ├── analyze.js             # POST /api/analyze/image & /barcode
│   │   ├── chat.js                # POST /api/chat
│   │   ├── compare.js             # POST /api/compare
│   │   ├── labelLies.js           # POST /api/label-lies
│   │   └── lookup.js              # GET  /api/lookup/barcode/:code
│   ├── services/
│   │   ├── geminiService.js       # All Gemini AI calls (OCR + analysis + label lies)
│   │   ├── lookupService.js       # Open Food Facts + USDA APIs
│   │   ├── compareService.js      # Head-to-head comparison prompt
│   │   └── labelLiesService.js    # Standalone label lies prompt
│   ├── utils/
│   │   ├── additives.js           # Harmful E-numbers lookup table (~40 entries)
│   │   ├── scoring.js             # Fast local pre-scoring algorithm
│   │   ├── imagePreprocess.js     # sharp: upscale, contrast, sharpen
│   │   └── barcode.js             # EAN-8/13/UPC-A validation
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/
        │   ├── results/
        │   │   ├── IngredientList.jsx  # Expandable ingredient cards with filter tabs
        │   │   ├── LabelLies.jsx       # Label Lies Detector UI
        │   │   ├── NutritionGrid.jsx   # 2x3 nutrient cards
        │   │   ├── RedFlags.jsx        # Warning cards for worst ingredients
        │   │   ├── ResultsChat.jsx     # In-page AI chat
        │   │   └── ScoreCard.jsx       # Grade circle + product meta
        │   ├── scanner/
        │   │   ├── CameraScanner.jsx   # WebRTC camera + ZXing barcode
        │   │   ├── ImageUploader.jsx   # Drag-and-drop upload zone
        │   │   └── ProfileForm.jsx     # Health condition toggles
        │   └── ui/
        │       ├── Badge.jsx           # Reusable grade/safety pills
        │       ├── MarkdownText.jsx    # Renders Gemini markdown responses
        │       ├── Navbar.jsx          # Fixed top nav with active route
        │       └── ProgressBar.jsx     # SSE step tracker
        ├── hooks/
        │   ├── useAnalysis.js          # SSE streaming state management
        │   └── useCamera.js            # WebRTC camera lifecycle
        ├── pages/
        │   ├── ComparePage.jsx         # Head-to-head product comparison
        │   ├── HomePage.jsx            # Landing page
        │   ├── ResultsPage.jsx         # Full analysis results + tabs
        │   └── ScanPage.jsx            # Upload zones + barcode input
        ├── services/
        │   └── api.js                  # All fetch calls to backend
        └── utils/
            ├── constants.js            # Colors, steps, processing labels
            └── format.js               # Number/nutrient formatters
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- A free Gemini API key — get one at [aistudio.google.com](https://aistudio.google.com/app/apikey) in 30 seconds, no credit card

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/labelwise.git
cd labelwise
```

### 2. Set up the backend
```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and add your Gemini key:
```
GEMINI_API_KEY=your_key_here
PORT=3001
NODE_ENV=development
USDA_API_KEY=DEMO_KEY
```

```bash
npm run dev
# → LabelWise backend running on http://localhost:3001
```

### 3. Set up the frontend
```bash
cd ../frontend
npm install
npm run dev
# → Local: http://localhost:5173
```

### 4. Open the app
Go to **http://localhost:5173** — both servers need to be running simultaneously.

---

## How to Use

### Basic scan (back label only)
1. Go to **Scan** page
2. Upload a photo of the back/side of any food product (ingredients + nutrition table)
3. Hit **Analyze Label**
4. Get your health score, ingredient breakdown, and AI summary

### Full scan with Label Lies (both images)
1. Upload the **back label** (required) + **front of pack** (optional)
2. Adding the front image:
   - Lets the AI identify the brand and product name correctly
   - Reads all marketing claims from the packaging
   - Enables the **Label Lies Detector** tab on the results page
3. Hit **Analyze + Check Label Claims**

### Compare two products
1. Scan any product and get results
2. Click **Compare with another product** at the bottom of the results page
3. Product A is pre-filled — add Product B via photo or barcode
4. Hit **Compare Now** for a head-to-head breakdown

### AI Chat
After any scan, open the **Ask AI** panel at the bottom of results. The AI knows everything about the product you just scanned and can answer any question about it.

---

## How the Scoring Works

The health score (0–100) is calculated in two passes:

**Pass 1 — Local pre-score (instant)**
Runs entirely on the server without an AI call. Checks:
- Sugar, salt, and saturated fat levels against WHO guidelines
- Ingredient list length (longer = more processed)
- NOVA processing level (1–4)
- Harmful additives against a hardcoded table of ~40 known E-numbers

**Pass 2 — AI deep analysis**
Gemini reviews everything holistically and produces the final grade. Also runs the Label Lies check if marketing claims were found.

| Grade | Score | Meaning |
|---|---|---|
| A | 80–100 | Whole food, clean ingredients |
| B | 60–79 | Mostly good, minor concerns |
| C | 40–59 | Mixed — some good, some bad |
| D | 20–39 | Several concerning ingredients |
| E | 0–19 | Ultra-processed, multiple red flags |

---

## Environment Variables

```bash
# backend/.env
GEMINI_API_KEY=        # Required — Gemini 2.5 Flash API key
PORT=3001              # Optional — defaults to 3001
NODE_ENV=development   # Optional
USDA_API_KEY=DEMO_KEY  # Optional — DEMO_KEY gives 30 req/hour free
```

---

## Planned Features (coming soon)
- [ ] Scan history with weekly health score trends
- [ ] Diet mode filter (keto, halal, kosher, high protein)
- [ ] Shareable health report cards
- [ ] User accounts and saved scans

---

## Contributing

This is a learning project built to explore AI-powered consumer tools. Pull requests welcome — especially for:
- Expanding the harmful additives database
- Improving OCR accuracy for specific label types
- Adding support for more regional product databases

---

## License

MIT — free to use, modify, and distribute.

---

## Acknowledgements

- [Google Gemini](https://deepmind.google/technologies/gemini/) — the AI brain behind everything
- [Open Food Facts](https://world.openfoodfacts.org/) — open product database used for barcode lookups
- [USDA FoodData Central](https://fdc.nal.usda.gov/) — government nutrition data
- [Stitch by Google](https://stitch.withgoogle.com/) — UI design generation

---

*Built as a learning project. Not a substitute for professional nutritional or medical advice.*
