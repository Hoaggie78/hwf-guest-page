# Guest Page

**A private, phone-friendly guest guide for your B&B or vacation rental: check-in steps, Wi-Fi, house rules, local picks and answers, kept in a Google Sheet.**

Send one link before arrival and guests stop texting you the same six questions. Change anything in the sheet and the page updates right away. Free, no app, no monthly fee.

*Made by [Hoagie Work Force](https://hoagieworkforce.com), hands-on AI and automation help for small businesses in Humboldt County, California. The cottage in this guide is made up.*

**[See the live demo →](https://hoaggie78.github.io/hwf-guest-page/demo.html)** (open it on your phone)

![The sample cottage's guest page on a phone](images/phone.jpg)

---

## Contents

1. [The problem this fixes](#1-the-problem-this-fixes)
2. [What it does (and doesn't do)](#2-what-it-does-and-doesnt-do)
3. [Before you start](#3-before-you-start)
4. [Set it up, step by step](#4-set-it-up-step-by-step)
5. [Sharing it with guests](#5-sharing-it-with-guests)
6. [If something goes wrong](#6-if-something-goes-wrong)
7. [Questions people ask](#7-questions-people-ask)
8. [Safety and privacy](#8-safety-and-privacy)
9. [Ask Claude or ChatGPT for help](#9-ask-claude-or-chatgpt-for-help)
10. [Want it done for you?](#10-want-it-done-for-you)
11. [For builders](#11-for-builders)

---

## 1. The problem this fixes

- In one guidebook company's data, **15.2% of guest questions had no answer** in the guidebook. The top gaps were Wi-Fi, cancellation policy, hair dryer, iron and heating. ([Touch Stay](https://touchstay.com/blog/airbnb-check-in-instructions))
- Airbnb only shows check-in details 48 hours before arrival, so guests ask earlier, directly. ([Be My Guest](https://be-my-guest.pages.dev/blog/why-guests-ask-same-questions))
- Hosts end up answering "what's the Wi-Fi?" and "where do we park?" by text, at 11 p.m., for every booking.

Guidebook apps cost a monthly fee. A PDF is hard to read on a phone and goes out of date. **Guest Page is one link, always current, and free.**

---

## 2. What it does (and doesn't do)

**It does:**

- Show a clean page: property name and welcome, **check-in and check-out times**, **Wi-Fi name and password with Copy buttons**, parking, and **Call / Text / Directions** buttons for you.
- Then: **Arriving** steps, **House rules**, **Our local picks** (grouped: coffee, walks, beaches…), **Questions** (tap to open), **Checking out** steps, and **Emergency** info.
- Hide any section you leave empty.
- Stay out of Google search (it's marked "noindex"), so only guests with the link find it.
- **Warn you** if a door, lockbox or alarm code ends up in the sheet (**Guest Page → Check my sheet**).

**It doesn't:**

- Send messages to guests. Paste the link into your booking platform's scheduled messages.
- Hold door codes. Send those through your booking platform. See [section 8](#8-safety-and-privacy).
- Cost anything.

---

## 3. Before you start

- [ ] **A Google account.**
- [ ] **A computer** for setup.
- [ ] **Your notes:** check-in steps, Wi-Fi, rules, your local favorites, the questions guests ask. [Section 9](#9-ask-claude-or-chatgpt-for-help) shows how Claude or ChatGPT can turn messy notes into the sheet's rows.
- [ ] **About 30 minutes.**

No coding. Every step says exactly what to click.

---

## 4. Set it up, step by step

### Part A: the Google Sheet

1. Go to **[sheets.new](https://sheets.new)** and name it **Guest page**.
2. Click **Extensions → Apps Script**. Click in the code, press **Ctrl+A** (**⌘+A** on a Mac) and delete it.
3. Open **[GuestPage.gs](dist/GuestPage.gs)**, click **Copy raw file** (two squares, top right), paste it in, and click **Save**.
4. Close that tab and **reload the sheet**. A **Guest Page** menu appears next to **Help**.
5. Click **Guest Page → Set up (first time)**:
   1. **Authorisation required** → **OK** → pick your Google account.
   2. **"Google hasn't verified this app"** → **Advanced** → **Go to … (unsafe)**. It's your own script; see [section 8](#8-safety-and-privacy).
   3. Tick **Select all**, click **Continue**, then **Guest Page → Set up (first time)** again.
6. Replace the sample cottage with yours:

   | Tab | Columns |
   |---|---|
   | **Info** | Property name, Welcome line, Address, Host name, Host phone, Check-in time, Check-out time, Wi-Fi name, Wi-Fi password, Parking, Emergency |
   | **Steps** | When (`Arriving` or `Leaving`) · Step · Detail |
   | **Rules** | Rule |
   | **Picks** | Category · Name · Why we love it · Link (must start with https://) |
   | **FAQ** | Question · Answer |

7. Click **Share** (top right) → **General access** → **Anyone with the link** → **Viewer** → **Done**.
8. Click **Guest Page → Check my sheet** and fix anything it lists.
9. Click **Guest Page → Get my page code** and copy the line it shows.

### Part B: the page (free, on Netlify)

1. On this page, click the green **Code** button → **Download ZIP**, then open (unzip) it.
2. Open the **docs** folder, then **config.js**:
   - **Mac:** right-click → **Open With → TextEdit**, then **Format → Make Plain Text**.
   - **Windows:** right-click → **Open with → Notepad**.
3. Replace the `sheetId:` line with the one you copied, and **save**.
4. Go to **[app.netlify.com/drop](https://app.netlify.com/drop)**, **sign up free**, and **drag the `docs` folder** onto the page.
5. Netlify shows your link (like `https://cozy-name-123.netlify.app`). Open it on your phone. That's your guest page.

---

## 5. Sharing it with guests

- **Booking platform messages:** add the link to your scheduled messages (Airbnb: Messages → Scheduled messages; VRBO: Automated messages), at booking, 3 days before arrival, and the morning of check-in.
- **In the room:** in Chrome, right-click the page → **Create QR code for this page** → download and print it for a card by the door.
- **Keep it current:** change the sheet any time; guests see it on their next refresh.

---

## 6. If something goes wrong

| What you see | What it means | What to do |
|---|---|---|
| Page says **"Setup needed: put your Sheet ID in config.js"** | config.js still has the placeholder. | Redo Part B steps 2–3 (plain text!), then drag the folder to Netlify again (**Deploys → drag and drop**). |
| Page says **"This page couldn't load right now"** | The sheet isn't shared, or a tab was renamed. | **Anyone with the link → Viewer**. Keep the tab names **Info, Steps, Rules, Picks, FAQ**. |
| A section is missing | It's empty in the sheet. | Add rows to that tab. |
| A pick isn't a link | The link doesn't start with https://. | Fix it in Picks. |
| **Check my sheet** warns about a code | A door, lockbox, gate or alarm code is in the sheet. | Remove it; send codes through your booking platform. |
| No **Guest Page** menu in the sheet | Not reloaded, or the script isn't saved. | Reload; check Extensions → Apps Script. |
| "Google hasn't verified this app" | Normal for your own script. | **Advanced → Go to … (unsafe)**, tick **Select all**, **Continue**. |

Still stuck? Email **contact@hoagieworkforce.com** or call or text **(707) 502-2302**.

---

## 7. Questions people ask

**Does it cost anything?** No. Netlify's free plan and Google Sheets are enough.

**Two properties?** Copy the sheet and make a second Netlify site.

**Can my co-host edit it?** Share the sheet with them as **Editor**.

**Can I change the colors?** Edit the four colors at the top of **docs/style.css**, then drag the folder to Netlify again.

**Can I use my own domain?** Yes: Netlify → Domain management.

---

## 8. Safety and privacy

- **Anyone with the link can read the sheet and the page.** That's how it works. So: **never put door, lockbox, gate or alarm codes in it.** Send codes through your booking platform. The Wi-Fi password is fine for most hosts; change it between seasons if you like.
- **The page is hidden from search engines** ("noindex"), has no forms, no cookies and no tracking.
- **The sheet's script only works on this sheet.** You can read every line in [`dist/GuestPage.gs`](dist/GuestPage.gs).
- **Why Google says "unverified":** Google only verifies apps published for the public. A script you paste into your own sheet never is.

---

## 9. Ask Claude or ChatGPT for help

Add the free **Guest Page helper** to Claude or ChatGPT. **Paste your old house manual or messy notes** and it writes rows for every tab. It also drafts your booking platform's scheduled messages and walks you through setup. Two-minute instructions: **[ai/README.md](ai/README.md)**.

---

## 10. Want it done for you?

**Hoagie Work Force** can build it with you: your own domain, photos, matching scheduled guest messages, a turnover calendar emailed to your cleaner each morning, and several properties in one place.

It's an **HWF-104 "Simple website or landing page"** job: a fixed price agreed in writing first, with 30 days of free fixes.

**[Book a free session](https://hoagieworkforce.com/#contact)** · call or text **(707) 502-2302** · **contact@hoagieworkforce.com**

---

## 11. For builders

| Path | What it is |
|---|---|
| `docs/` | The page: plain HTML, CSS and `guest.js`, no build step, `noindex`. Reads five tabs through Google's CSV link. `demo.html` has the sample built in. |
| `src/` | The sheet script: Set up, Check my sheet (including a door-code warning), Get my page code. `src/GuestCore.js` is a copy of `docs/guest.js` (a test keeps them identical). |
| `dist/GuestPage.gs` | The one file to paste (`npm run bundle`). |
| `ai/` | Claude skill and ChatGPT GPT (`npm run build-ai`). |

```sh
npm test
```

Issues and pull requests are welcome.

## License

[MIT](LICENSE): free for anyone to use, change and share, including in a business.
