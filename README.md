# LOC MADE website — setup and launch guide

A complete five-page website: Home, About Us, Services, Gallery and Contact Us.
Plain HTML, CSS and JavaScript. No libraries, no build step and nothing to install.

To preview it, open `index.html` in a browser. To publish it, upload the whole folder
to your host with `index.html` at the root. Keep `styles.css`, `main.js`, `images/` and
`videos/` next to the pages.

---

## 1. Set up before launch (5 minutes)

Open `main.js`. The settings are at the **top** of the file:

```js
const config = {
  booking: "[YOUR CALENDLY LINK]",
  email: "lucastran200305@gmail.com",
  phone: "513 888 4353",
  form: "[YOUR FORMSPREE ENDPOINT]",
  area: "Working online with clients anywhere",
  hours: "[replies within 24 hours, or my real hours]"
};
```

Keep the quotes and commas. Any value that still starts with `[` counts as "not set up yet".

| Setting | What to put there | What happens until you do |
|---|---|---|
| `booking` | Your full Calendly link for the free 20-minute call, starting with `https://` | Every "Book a Free 20-Min Call" button opens an email to you instead. The planner's button pre-fills that email with the visitor's choices. |
| `form` | Your Formspree endpoint, like `https://formspree.io/f/abcd1234`. In Formspree, confirm the email that receives messages. Never paste a private key here. | The contact form tells visitors it isn't connected yet, keeps what they typed and offers to send it from their email app. Nothing is lost. |
| `hours` | Your real hours or reply time. Use `\n` for a new line, for example `"Monday to Friday, 9 AM to 5 PM\nReplies within one business day"` | The hours line is hidden everywhere, so visitors never see the bracket text. Only promise hours you can keep. |
| `email`, `phone`, `area` | Already filled in | — |

If you change your email or phone later, also search the `.html` files for the old value and
replace it. The script updates them automatically, but the HTML copy is what shows if a
browser blocks scripts.

---

## 2. What's on each page

**Home (`index.html`)**
- Animated hero: a sample customer message is sorted by AI, drafted, approved and booked.
- Six-slide service showcase: 5 seconds per slide, pause/play, dots, arrows, swipe and keyboard. It pauses on hover, keyboard focus, a hidden tab or when scrolled away, and never moves on its own for visitors who prefer reduced motion.
- Scroll story: one inquiry followed step by step.
- **"What could your business do smarter?"** planner: visitors tick problems and get a ranked plan with reasons and a booking button.
- Service cards, process, video strip, FAQ and contact section.

**Services (`services.html`)** — six live demos, all clearly labeled as simulations:
1. AI Automation: run a sample message through the workflow, then approve the reply.
2. Websites & Booking: book a demo appointment, and switch between desktop and mobile views.
3. Marketing & Content: a campaign dashboard with demo data and clickable posts.
4. Writing: drag the divider to compare original and rewritten copy.
5. Branding: explore a made-up brand kit, before and after.
6. Website Maintenance: run a health check, then apply fixes.

Each service also keeps its original before-and-after sample image, which opens larger on click.

**Gallery (`gallery.html`)** — featured film, filters, hover previews on desktop, project
breakdowns, a full-screen viewer with next/previous, and before-and-after comparisons.
Links like `gallery.html#booking` open the gallery already filtered to that service.

**About Us (`about.html`)** — uses your existing headshot `images/lucas.webp` unchanged,
plus your story, approach, process, commitments and the booking sample video.

**Contact Us (`contact.html`)** — Formspree form with validation, copy buttons for email and
phone, and a "what happens next" section.

---

## 3. Replacing sample content

Everything sample is labeled on the page ("Sample mockup", "Simulated", "Demo data",
"Sample names"). Keep those labels until you have real, approved work to show.

- **Real client work:** `about.html` and `services.html` each contain a `<template id="approvedWork">`.
  Copy its contents into the page and fill in the brackets once a client agrees.
- **Testimonials:** `gallery.html` has `<template id="approvedTestimonial">`. Only add real,
  approved quotes.
- **Images:** the six `images/*-hero.webp` files are the Home slideshow. The CSS shows only
  their right-hand artwork. Keep the same names, or update the `src` and `alt` text.
- **Sample before-and-after images:** the `images/*-example.webp` files contain claims and
  numbers outside the visible area. The page crops to show only the before and after panels.
  If you swap an image, replace the whole `<span class="comparison">` with your own.
- **Videos:** `videos/<service>.mp4` with a matching `videos/<service>.webp` poster. Keep the names
  when replacing. New gallery items go inside `<div class="gallery">`; set `data-service` to one of
  automation, booking, marketing, writing, branding or maintenance.

---

## 4. Optional: link previews on social media

Once the site has a domain, add this to the `<head>` of each page so shared links show a picture
(use your real domain):

```html
<meta property="og:image" content="https://yourdomain.com/images/automation-hero.webp">
```

---

## 5. Test before launch

Already checked on Chrome at 1440, 1024, 768, 390 and 360 pixels wide: no script errors, no
sideways scrolling, every internal link and file resolves, and every interactive part works,
including with reduced motion turned on. After publishing, check these on the live site:

- [ ] Open every booking button and confirm the right Calendly event, length and time zone.
- [ ] Send a real test message through the form and confirm it reaches your inbox.
- [ ] Tap the email and phone links on a phone.
- [ ] Check the site loads over HTTPS and the tab icon shows.
- [ ] Look at each page on your own phone, in portrait and landscape.

---

## 6. Notes

- **Page transitions** use the browser's built-in View Transitions (Chrome, Edge and recent Safari).
  Other browsers simply load the next page normally.
- **Motion:** if a visitor's device is set to reduce motion, animations are turned off and the
  slideshow stays still. Everything still works.
- **Performance:** videos only download when someone plays them (or hovers a gallery card on a
  desktop computer). Hover previews are skipped on data-saver connections.
- **Browsers:** current versions of Chrome, Edge, Safari and Firefox.
