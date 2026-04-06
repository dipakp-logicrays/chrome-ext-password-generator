# Password Generator - Chrome Extension

A modern Chrome extension that generates secure, customizable passwords with a built-in history to recall previously generated passwords.

## Overview

Password Generator lets you instantly create strong, random passwords right from your browser toolbar. Customize length, character types, and exclusions to meet any site's requirements. Every generated password is saved to a searchable history so you can copy it again anytime.

## Features

- **Secure Generation** — Uses `crypto.getRandomValues()` for cryptographically secure random passwords
- **Password Strength Indicator** — Visual bar showing Weak, Medium, Strong, or Very Strong with color coding
- **Customizable Length** — Slider to set password length from 4 to 64 characters (default: 16)
- **Character Options** — Toggle Uppercase (A-Z), Lowercase (a-z), Digits (0-9), and Symbols (!@#$%^&*)
- **Exclude Characters** — Remove ambiguous or unwanted characters (e.g., `0O1lI`)
- **One-Click Copy** — Copy password to clipboard with visual feedback
- **Password History** — Browse, re-copy, or delete previously generated passwords with timestamps
- **Modern Card-Based UI** — Clean design with gradient theme, smooth animations, and tab navigation
- **Lightweight** — No external dependencies, pure HTML/CSS/JS

## How to Install

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** using the toggle in the top-right corner
4. Click **Load unpacked**
5. Select the `password-generator` folder
6. The extension icon (lock) will appear in your Chrome toolbar

## How to Use

### Generator Tab

1. Click the extension icon in the Chrome toolbar
2. A password is automatically generated with default settings
3. Adjust settings as needed:
   - **Length** — Drag the slider to set password length (4-64)
   - **Characters** — Check/uncheck Uppercase, Lowercase, Digits, Symbols
   - **Exclude** — Type characters you want to exclude (e.g., `0O1lI`)
4. Click the **refresh icon** to regenerate with current settings
5. Click the **copy icon** or **"Generate & Copy"** button to copy and save to history
6. The strength bar updates in real-time as you change settings

### History Tab

1. Switch to the **History** tab to see all previously generated passwords
2. Each entry shows:
   - The generated password
   - Timestamp (e.g., "Generated on: 06/04/2026, 14:30:25")
3. Click the **copy icon** on any entry to re-copy it to clipboard
4. Click the **trash icon** to delete a single entry
5. Click **"Delete All"** to clear the entire history (with confirmation prompt)

## Password Strength Levels

| Strength     | Criteria                              | Color   |
|--------------|---------------------------------------|---------|
| Weak         | Length < 8 or only 1 character type   | Red     |
| Medium       | Length 8-11 with 2+ character types   | Orange  |
| Strong       | Length 12-15 with 3+ character types  | Green   |
| Very Strong  | Length 16+ with all 4 character types | Emerald |

## Example

With default settings (length 16, all character types enabled):

```
Generated: kR7#mP2$xL9&nQ4!
Strength:  Very Strong (green bar at 100%)
```

With digits-only, length 6:

```
Generated: 847392
Strength:  Weak (red bar at 25%)
```

## Project Structure

```
password-generator/
├── manifest.json       # Chrome Extension manifest (v3)
├── popup.html          # Popup UI structure with tabs
├── popup.css           # Modern card-based styling
├── popup.js            # Generation logic, history, and UI
├── README.md           # Project documentation
└── icons/
    ├── icon16.png      # Toolbar icon
    ├── icon48.png      # Extensions page icon
    └── icon128.png     # Chrome Web Store icon
```

## Permissions

| Permission       | Why                                          |
|------------------|----------------------------------------------|
| `storage`        | Save password history and user preferences   |
| `clipboardWrite` | Copy generated passwords to clipboard        |

## Tech Stack

- **Chrome Extension Manifest V3**
- **HTML5** — Semantic markup with accessibility attributes
- **CSS3** — Custom properties, flexbox, gradients, animations
- **Vanilla JavaScript** — No frameworks or libraries
- **Web Crypto API** — `crypto.getRandomValues()` for secure randomness

## Browser Compatibility

- Google Chrome (v88+)
- Microsoft Edge (Chromium-based)
- Other Chromium-based browsers (Brave, Opera, Vivaldi)

## License

This project is open source and available for personal and commercial use.
