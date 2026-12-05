# iOS / App Store Release — Hindu Calendar 2027

Uses the **same EAS setup as Hanuman Chalisa**: Expo account `akcatalyst`, iOS credentials stored remotely on EAS, and the same Apple Developer team.

| | |
|---|---|
| EAS project | `@akcatalyst/hindu-calendar` (https://expo.dev/accounts/akcatalyst/projects/hindu-calendar) |
| Bundle ID | `new.hindu.calendar` |
| Version | 1.0.0 (build number managed remotely by EAS, auto-incremented) |
| Devices | iPhone only (`supportsTablet: false`, so no iPad screenshots are needed) |
| Encryption | `ITSAppUsesNonExemptEncryption: false`, so App Store Connect won't ask about export compliance |

## Why you need to run two commands yourself

The first iOS build for a new bundle ID must register `new.hindu.calendar` with Apple and create its provisioning profile. That needs your **Apple ID login with 2FA**, which only works in an interactive terminal. After this one-time step, every later build and submit runs without prompts.

## Commands (run in your terminal)

```bash
cd /media/kapil-dev-pal/7a280d65-6fba-42c4-8b08-ad8764f0ddaf1/school/calander

# 1. Build for the App Store on EAS servers (about 15–25 min)
npx eas-cli@latest build --platform ios --profile production
```
When prompted:
- **"Do you want to log in to your Apple account?"** → **Yes**. Use the same Apple ID as Hanuman Chalisa and enter the 2FA code.
- **Team** → pick the same team as Hanuman Chalisa.
- **"Reuse this distribution certificate?"** → **Yes**. It's the one Hanuman Chalisa already uses.
- **"Generate a new Apple Provisioning Profile?"** → **Yes**.

```bash
# 2. Upload the finished build to App Store Connect / TestFlight
npx eas-cli@latest submit --platform ios --latest
```
When prompted:
- Log in with the same Apple ID.
- **"Create a new App Store Connect app?"** → **Yes**. Name: `Hindu Calendar 2027`, SKU: `hindu-calendar-2027`, Language: English (U.S.) or Hindi.
  - App names are unique across the whole App Store. If the name is taken, use `Hindu Calendar 2027 – Hindi` or `Hindu Panchang Calendar 2027`.
- Accept generating an **App Store Connect API key** if offered. Later submits then won't need your Apple login.

After the upload, Apple processes the build (about 10–30 min). It then appears in **App Store Connect → TestFlight**.

Optional: put the App Store Connect app ID into `eas.json`, like Hanuman Chalisa, so future submits skip the question:
```json
"submit": { "production": { "ios": { "ascAppId": "<numeric Apple ID from App Store Connect → App Information>" } } }
```

## 3. Fill in the App Store listing (App Store Connect → your app → 1.0)

**Name** (max 30): `Hindu Calendar 2027`

**Subtitle** (max 30):
```
Hindi wall calendar, offline
```

**Promotional text** (max 170):
```
All 12 months of the 2027 Hindi calendar — front and back pages, exactly as printed. Zoom into every tithi and festival. No internet, no ads, no login.
```

**Description** (max 4000):
```
Hindu Calendar 2027 brings the traditional Hindi wall calendar to your iPhone — every month, front and back, exactly as it is printed.

ALL 12 MONTHS OF 2027
Every month in a clean grid. Tap any month to open it instantly.

FRONT AND BACK PAGES
Just like the printed calendar, each month has two sides. Switch with the Front / Back tabs, or simply swipe.

ZOOM INTO EVERY DETAIL
Pinch to zoom up to 5×, double-tap anywhere, or use the large + and − buttons. Drag to move around and tap Fit to see the whole page.

WORKS FULLY OFFLINE
All calendar pages are stored inside the app. No internet connection needed — perfect for travel and temples.

PRIVATE BY DESIGN
• No sign-up or login
• No ads
• No tracking or data collection

Hindu Calendar 2027 is a faithful digital copy of the printed calendar pages. All dates and information come directly from the printed calendar.

हिन्दू कैलेंडर 2027 — दीवार का पंचांग अब आपके फ़ोन में। सभी 12 महीने, आगे और पीछे दोनों पृष्ठ, ज़ूम करके पढ़ें, बिना इंटरनेट के।
```

**Keywords** (max 100, comma-separated, no spaces):
```
panchang,hindi,tithi,vrat,tyohar,festival,hindu,2027,offline,puja,ekadashi,wall,patra,muhurat
```

**Support URL:** `<a public page with your support email, e.g. the privacy policy page>`
**Privacy Policy URL:** the same hosted `privacy-policy.html` used for Google Play
**Category:** Primary **Reference**, Secondary **Lifestyle**
**Copyright:** `2027 <DEVELOPER NAME>`
**Age rating:** answer **None** to everything → **4+**

**Screenshots:** upload all four files from `app-store-assets/` to **iPhone 6.9" Display**, in order:
1. `iphone-6.9-screenshot-01-home-1320x2868.jpg`
2. `iphone-6.9-screenshot-02-month-1320x2868.jpg`
3. `iphone-6.9-screenshot-03-zoom-1320x2868.jpg`
4. `iphone-6.9-screenshot-04-back-1320x2868.jpg`

App Store Connect scales these down for smaller iPhones automatically.

**App icon:** taken from the build automatically.

## 4. App Privacy (App Store Connect → App Privacy)

**"Do you or your third-party partners collect data from this app?"** → **No, we do not collect data from this app.**

The label shows **"Data Not Collected"**. That's accurate: no analytics, no accounts, no network calls. The rating prompt is Apple's own system sheet.

## 5. Submit for review

1. **Build** → choose the build that EAS uploaded.
2. **App Review Information**:
   - Sign-in required: **No**.
   - Notes:
     ```
     Offline calendar viewer. No login. Open any month on the home screen; use the Front/Back tabs, pinch or the + / − buttons to zoom. No network access is required.
     ```
3. **Add for Review → Submit**.

## Review risks to know about

- **Guideline 5.2 (Intellectual property):** the app shows a commercially printed calendar, with the publisher's name visible. Apple may ask for proof that you're allowed to use it. Have the publisher's written permission ready to attach in your reply to App Review.
- **Guideline 4.2 (Minimum functionality):** Apple sometimes rejects apps that mainly display images. Zoom, the Front/Back pager, month navigation and the offline design help. If it's rejected, adding features like a festival list or reminders makes the app stronger.

## Next iOS update

```bash
# bump "version" in app.json (e.g. 1.0.1) — build number auto-increments on EAS
npx eas-cli@latest build --platform ios --profile production --auto-submit
```
