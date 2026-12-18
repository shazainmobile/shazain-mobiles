# Shazain Mobiles website

Shop website for Shazain Mobiles, Multan Mall Plaza, Multan.
New phones, used phones and accessories, each with a **Buy on WhatsApp** button that sends the item's details to +92 317 6642366.

- `index.html` is the website customers see.
- `admin.html` is the admin panel for adding, editing and removing items.
- `data/store.json` holds all items and shop details. The admin panel updates this file for you.
- `images/` holds the photos uploaded from the admin panel.

---

## 1. Put the website on GitHub Pages (one time, about 10 minutes)

1. Sign in at **github.com** (make a free account if needed).
2. Tap **+** (top right) → **New repository**.
   - Name: `shazain-mobiles`
   - Select **Public**.
   - Tap **Create repository**.
3. On the new page tap **uploading an existing file**.
   Drag **everything inside** the `shazain-mobiles` folder (index.html, admin.html, admin.webmanifest, favicon.svg, and the `assets`, `data`, `icons`, `images` folders) into the box. Tap **Commit changes**.
4. Go to **Settings** → **Pages**.
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)** → **Save**.
5. Wait 1 to 2 minutes. Your website is now live at:
   `https://YOUR-USERNAME.github.io/shazain-mobiles/`

> Tip: if the `.nojekyll` file did not upload (hidden files sometimes don't), the site still works.

## 2. Connect the admin panel (one time on each phone or computer)

1. Open `https://YOUR-USERNAME.github.io/shazain-mobiles/admin.html`
2. You need a **secret key** (GitHub token):
   - github.com → your photo → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
   - Name: `Shop admin`. Expiration: the longest option.
   - Repository access: **Only select repositories** → `shazain-mobiles`
   - Permissions → Repository permissions → **Contents: Read and write**
   - **Generate token**, then copy it.
3. In the admin panel, enter your GitHub username, `shazain-mobiles`, and paste the key. Tap **Connect**.

Done. From now on just open `admin.html` and use it. The browser remembers the connection.

**When the key expires**, the admin panel will say so. Make a new key the same way, open Settings → Disconnect, and connect again.

**Keep the key private.** The admin page itself is public, but nobody can change anything without your key.

## 3. Opening and using the admin panel

**The admin link is your website address + `/admin.html`:**

- Before buying a domain: `https://YOUR-USERNAME.github.io/shazain-mobiles/admin.html`
- After buying a domain: `https://shazainmobiles.com/admin.html` (your own domain)

**Make it an app icon on your phone (recommended):** open the admin link in Chrome → tap the **⋮** menu → **Add to Home screen**. (iPhone Safari: **Share** → **Add to Home Screen**.) A "Shop Admin" icon appears on your phone. Tap it any time to add or remove phones. The admin link is also shown inside the panel under **Settings**, with a Copy button.

There is no admin button on the public website, so customers will not see it.

**Adding a phone (5 easy steps in one screen):**
1. Tap **+ Add phone or accessory** (big orange button).
2. Pick **New phone**, **Used phone** or **Accessory**.
3. Tap the photo box → take a picture or choose from gallery (add as many as you like).
4. Tap a brand, storage and colour from the ready-made buttons (or type), then type the model name and price.
5. Tap **Save and publish**. The website updates in about 1 minute.

**Other buttons:**
- **Mark as sold** keeps the item on the website with a "Sold" label (customers can ask for something similar). **Back in stock** reverses it.
- **Edit** changes price, photos or details. **Delete** removes the item and its photos.
- **Shop details** tab: WhatsApp number, address, Google Maps link and opening hours.
- **Settings** → **Download a backup** saves a copy of all items to your device.
- The first time, the site shows **sample items**. Tap **Remove all samples** once your own stock is added.

If you don't see a change on the website, wait a minute and refresh the page.

## 4. Use your own domain (e.g. shazainmobiles.com)

1. Buy the domain from any seller (Namecheap, GoDaddy, PKNIC for .pk, etc.).
2. In the domain seller's **DNS settings**, add:
   - Four **A** records for `@` pointing to:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - One **CNAME** record for `www` pointing to `YOUR-USERNAME.github.io`
3. In GitHub: repository **Settings** → **Pages** → **Custom domain** → type `shazainmobiles.com` → **Save**.
4. When it shows the check mark (can take a few hours), tick **Enforce HTTPS**.

Your admin panel will then be at `https://shazainmobiles.com/admin.html`.

## Photo tips

- Take photos on a plain white or light background, in daylight.
- Square photos look best. The first photo is the main one on the card.
- Photos are made smaller automatically before upload, so the site stays fast.
