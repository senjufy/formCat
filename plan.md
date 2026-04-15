# FormCat: The Absolute Blueprint

FormCat is a privacy-first, AI-powered browser extension that automates the filling of **any** online form through a delightful, cat-centric user experience. This document serves as the single source of truth for the project's vision, architecture, and execution.

---

## 1. Vision & Core Value
- **The Problem:** Users are forced to repetitively type the same personal, professional, and financial data into countless web forms (signups, checkouts, applications, government portals, etc.).
- **The Core Value:** Eliminate repetitive data entry across the **entire web**. FormCat is not just for job sites; it is a universal form-filling companion.
- **The UX Hook:** A small animated cat that appears when forms are detected. The cat is the interface, making a mundane task memorable and viral.
- **The Privacy Mandate:** All sensitive data is stored **locally and encrypted** via `crypto-js`. Nothing sensitive touches any server.

---

## 2. Technical Architecture (Zero Budget Approved)
- **Platform:** Manifest V3 Chrome Extension (Cross-compatible with Firefox).
- **Core Stack:** Vanilla JavaScript (minimalist content scripts), CSS Sprite Animations, TailwindCSS (CDN-based for UI).
- **Storage:** `chrome.storage.local` with AES encryption.
- **AI Layer:** 
    - **Primary:** Rule-based regex pattern matching (`patterns.js`).
    - **Advanced:** Google Gemini API (Free Tier) for ambiguous fields.
    - **Fallback:** Groq API (Free Tier).
- **Backend (Optional Sync):** Supabase (Free Tier) for encrypted vault backups.

---

## 3. Universal File Structure
```text
formcat-extension/
├── manifest.json         # Manifest V3 configuration
├── background/
│   └── service-worker.js # Background tasks & API routing
├── content/
│   ├── content.js        # DOM monitoring (MutationObserver)
│   ├── cat.js            # Cat state & animation controller
│   ├── form-reader.js    # Field detection & context extraction
│   ├── form-filler.js    # Native event-compliant field population
│   └── teach-mode.js     # User-driven field mapping interface
├── popup/                # Extension UI
├── vault/
│   ├── vault.js          # CRUD operations for encrypted data
│   ├── vault-schema.js   # The "Single Source of Truth" data structure
│   └── encryption.js     # crypto-js implementation
├── ai/
│   ├── classifier.js     # Gemini/Groq integration
│   └── patterns.js       # Rule-based regex library
├── cat/                  # Assets & Styles
│   ├── cat.css           # Sprite animation logic
│   └── sprites/          # Cat animation frames
└── utils/                # Helpers & Constants
```

---

## 4. The Vault: Data Schema
The Vault is the user's complete digital identity. Every form field maps to a path in this schema.

### Core Sections:
1. **Personal:** Names (English/Bangla), DOB, Gender, Religion, Nationality, IDs (NID, Passport, TIN).
2. **Contact:** Multi-label Phones, Emails, Current/Permanent Addresses, Social Links.
3. **Professional:** Current Role, Experience History, Skills, Salary (BDT/USD), References.
4. **Education:** SSC, HSC, University Degrees, Certifications.
5. **Financial:** Bank Accounts, Mobile Banking (bKash/Nagad), Freelancer IDs.
6. **Custom Fields:** User-taught mappings (e.g., "Blood Group", "Father's Name").
7. **Profiles:** Contextual overrides (e.g., "Freelance Profile" vs "Full-time Profile").

---

## 5. The Cat: Interaction Specification
The cat is the product. Its behavior must feel "alive."

### Appearance Logic:
- **Trigger:** Scan page for `<form>` or `input` fields.
- **Condition:** Appear if 3+ fields exist OR if "name" and "email" are both present.
- **Animation:** Cat walks in from off-screen, sits near the first field, and enters an idle state (tail swish/blink).

### States & Animations:
- `idle_sit`: Default waiting state.
- `working`: Walking to fields and "tapping" them during the fill process.
- `happy`: Success animation after form completion.
- `confused`: Triggered when a field cannot be classified.
- `teaching`: Curious state when the user is mapping a new field.

---

## 6. Form Field Classification System
### Phase 1: Rule-Based (Patterns)
Uses `patterns.js` to match field labels, IDs, and placeholders against the Vault Schema.
*Example:* `/first.?name|given.?name/i` -> `personal.name.first`.

### Phase 2: AI Classification
When patterns fail, the `classifier.js` sends the field label and surrounding DOM context to Gemini API to predict the `vaultPath`.

---

## 7. Technical Implementation "Hard Parts"
- **Framework Compatibility:** Use native value setters and dispatch `input`/`change` events to ensure React/Vue/Angular forms detect the fill.
- **Shadow DOM:** Traverse with `composed: true` to find hidden fields.
- **Selects/Dropdowns:** Fuzzy match vault values against `<option>` text.
- **Security:** Use `crypto-js` for AES-256 encryption. Master password never stored in plain text.

---

## 8. The 60-Day Build Plan
- **Days 1-7 (Phase 1):** Basic extension structure, form detection, and the walking/clicking cat.
- **Days 8-14 (Phase 2):** Rule-based autofill, "Teach Mode," and basic Vault encryption.
- **Days 15-21 (Phase 3):** Full Vault UI, stress testing on real sites, and marketing asset creation.
- **Day 22 (Launch):** Public release on Chrome/Firefox stores.
- **Days 23-60 (Iteration):** Gemini AI integration, Job Tracker, and "Pro" tier features (Paddle integration).

---

## 9. Success Metrics & North Star
**North Star:** "Does this help the cat fill the form faster and more reliably?"
- **Success:** 80% fill accuracy on any random form by Day 14.
- **Growth:** 100+ installs on Launch Day; 1000+ by Week 6.
- **Revenue:** 10 paying Pro users by Day 60.

---

## 10. Operational Guidelines for AI
1. **Always** use Manifest V3 APIs.
2. **Never** suggest paid services for core functionality.
3. **Prefer** Vanilla JS for content scripts to keep performance high.
4. **Prioritize** the "Teach Mode"—if the cat can't fill it, the user must be able to teach it easily.
5. **Universal Focus:** Ensure field patterns cover common e-commerce, government, and signup fields, not just career portals.
