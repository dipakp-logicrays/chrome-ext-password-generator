# Password Generator - Chrome Extension Plan

## Overview
A Chrome extension that generates secure, customizable passwords with a history feature to recall previously generated passwords. Uses a card-based UI design consistent with the Time to Decimal Calculator extension.

---

## Features

### 1. Generator Tab (Main View)

#### Password Display Area
- Generated password displayed in a read-only input field
- **Copy button** (clipboard icon) next to the password field
- **Regenerate button** (refresh icon) to generate a new password with same settings
- **Password strength indicator** bar below the password (Weak / Medium / Strong / Very Strong) with color coding (red/orange/green/dark green)

#### Password Length Control
- **Slider** (range input) to adjust password length (range: 4-64, default: 16)
- Numeric display showing current length value
- Slider styled with gradient matching the primary theme

#### Character Options (Checkboxes)
- **Uppercase Letters (A-Z)** - checked by default
- **Lowercase Letters (a-z)** - checked by default
- **Digits (0-9)** - checked by default
- **Symbols (!@#$%^&*)** - checked by default

#### Custom Characters
- **Include Characters** - text input to specify additional custom characters to include
- **Exclude Characters** - text input to specify characters to exclude (e.g., ambiguous chars like `0O1lI`)

#### Generate Button
- "Generate Password" primary action button
- Auto-generates on page load and on any setting change
- Copies to clipboard with visual feedback ("Copied!" tooltip/toast)

---

### 2. History Tab

#### Password History List
- Each entry displayed as a card/row containing:
  - **Password text** (partially masked or full, with monospace font)
  - **Generated timestamp** (e.g., "Generated on: 06/04/2026, 14:30:25")
  - **Copy button** (clipboard icon) to re-copy the password
  - **Delete button** (trash icon) to remove individual entry
- Scrollable list (max-height with overflow scroll)
- Most recent passwords at the top

#### History Actions
- **"Delete All"** button at the bottom to clear entire history
- Confirmation prompt before deleting all
- Empty state message when no history exists: "No passwords generated yet"

#### Storage
- History saved in `chrome.storage.local`
- Store up to **50 most recent** passwords (auto-prune oldest)
- Each entry stores: `{ password, timestamp, length, options }`

---

## UI/UX Design

### Design System (Matching Time to Decimal Calculator)
- **Width:** 400px popup
- **Font:** System font stack (-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto...)
- **Color scheme:**
  - Primary gradient: `#667eea` to `#764ba2`
  - Background: `#f0f2f5`
  - Surface/Card: `#ffffff`
  - Text: `#1e293b`
  - Text secondary: `#64748b`
  - Border: `#e2e8f0`
- **Card style:** White background, `border-radius: 12px`, `box-shadow: 0 2px 8px rgba(0,0,0,0.08)`, `margin: 12px`, `padding: 20px`
- **Buttons:** Rounded with gradient background, hover elevation effect
- **Transitions:** 0.25s ease for all interactive elements

### Layout Structure
```
+------------------------------------------+
|          HEADER (gradient bg)            |
|    [Key Icon] Password Generator         |
|    Generate secure passwords instantly   |
+------------------------------------------+
|     [Generator]  |  [History]   <- Tabs  |
+------------------------------------------+
|                                          |
|  +-- Password Display Card -----------+  |
|  |  [ generated-password-here ] [C][R] |  |
|  |  [====strength bar==========] Strong|  |
|  +------------------------------------+  |
|                                          |
|  +-- Settings Card -------------------+  |
|  |  Password Length: 16                |  |
|  |  [========O==========] slider       |  |
|  |                                     |  |
|  |  Characters Used:                   |  |
|  |  [x] Uppercase (A-Z)               |  |
|  |  [x] Lowercase (a-z)               |  |
|  |  [x] Digits (0-9)                  |  |
|  |  [x] Symbols (!@#$%^&*)            |  |
|  |                                     |  |
|  |  Exclude: [ o0O1lI            ]     |  |
|  +------------------------------------+  |
|                                          |
|  [ Generate & Copy ]  <- Primary Button  |
|                                          |
|          Footer v1.0                     |
+------------------------------------------+
```

### History Tab Layout
```
+------------------------------------------+
|          HEADER (gradient bg)            |
+------------------------------------------+
|     [Generator]  |  [History]            |
+------------------------------------------+
|                                          |
|  +-- History Entry Card ---------------+  |
|  |  7NrA1DcM!IS$yZB              [C][D]|  |
|  |  Generated on: 06/04/2026, 14:30:25 |  |
|  +------------------------------------+  |
|                                          |
|  +-- History Entry Card ---------------+  |
|  |  &NGJ^rhxe1iPngh              [C][D]|  |
|  |  Generated on: 06/04/2026, 14:30:24 |  |
|  +------------------------------------+  |
|                                          |
|  ... more entries (scrollable) ...       |
|                                          |
|  [ Delete All ]  <- Danger Button        |
|                                          |
+------------------------------------------+
```

---

## File Structure

```
password-generator/
├── manifest.json          # Chrome Extension manifest v3
├── popup.html             # Main popup HTML
├── popup.css              # Styles (card design system)
├── popup.js               # Generator logic, history, UI
├── icons/
│   ├── icon16.png         # 16x16 toolbar icon
│   ├── icon48.png         # 48x48 extension icon
│   └── icon128.png        # 128x128 store icon
└── .claude/
    └── plans/
        └── password-generator-chrome-extension.md
```

---

## Technical Implementation

### manifest.json
- `manifest_version: 3`
- Permissions: `["storage", "clipboardWrite"]`
- Action: `default_popup: "popup.html"`

### Password Generation Logic (`popup.js`)
- Use `crypto.getRandomValues()` for cryptographically secure random generation
- Build character pool from selected options
- Filter out excluded characters
- Ensure at least one character from each selected category (for strength)
- Shuffle final password to avoid predictable patterns

### Password Strength Calculation
- **Weak:** length < 8 or only 1 character type
- **Medium:** length 8-11 with 2+ character types
- **Strong:** length 12-15 with 3+ character types
- **Very Strong:** length 16+ with all 4 character types
- Visual bar with colors: red, orange, green, dark green

### History Management
- On "Generate & Copy" or "Copy" action, save password to history
- Store in `chrome.storage.local` under key `passwordHistory`
- Auto-limit to 50 entries (FIFO - remove oldest)
- Each entry: `{ id, password, timestamp, length, options }`

### Tab Switching
- Two tabs: "Generator" and "History"
- Active tab highlighted with primary color underline
- Content swaps with fade animation
- Remember last active tab via `chrome.storage.local`

---

## Implementation Steps

### Step 1: Project Setup
- Create directory structure
- Create `manifest.json` with required permissions
- Create placeholder icons

### Step 2: HTML Structure
- Build `popup.html` with header, tabs, generator card, settings card, history section
- Semantic HTML with proper accessibility (labels, aria attributes)

### Step 3: CSS Styling
- Port card design system from Time to Decimal Calculator
- Add tab styles, slider styles, strength bar, history list styles
- Responsive within 400px width

### Step 4: Generator Logic
- Implement secure password generation with `crypto.getRandomValues()`
- Character pool building with include/exclude
- Strength calculation and display
- Auto-generate on load and settings change

### Step 5: Copy & Clipboard
- Copy to clipboard using `navigator.clipboard.writeText()`
- Visual "Copied!" feedback (tooltip or brief text change)
- Save to history on copy

### Step 6: History Feature
- CRUD operations on `chrome.storage.local`
- Render history list with copy/delete per entry
- "Delete All" with confirmation
- Empty state handling

### Step 7: Polish & Testing
- Test all character combinations
- Test edge cases (all options unchecked, very long passwords)
- Verify history persistence across popup open/close
- Cross-browser compatibility check
- Generate final icons

---

## Password Strength Bar Colors
| Strength    | Color   | Hex       |
|-------------|---------|-----------|
| Weak        | Red     | `#ef4444` |
| Medium      | Orange  | `#f59e0b` |
| Strong      | Green   | `#10b981` |
| Very Strong | Emerald | `#059669` |

---

## Edge Cases to Handle
- All character options unchecked → show warning, keep at least one checked
- Password length less than number of selected character types → adjust minimum
- Clipboard API not available → fallback with `document.execCommand('copy')`
- Storage full → gracefully handle with error message
- Very long passwords (64 chars) → ensure password display is scrollable/truncated with full view on hover
