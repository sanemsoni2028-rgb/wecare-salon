# We Care Salon app

Booking app of We Care Salon & Cosmetology Centre, Ashiyana, Lucknow.

**App link:** https://sanemsoni2028-rgb.github.io/wecare-salon/

## Change rates or details

- **Rates, without code** (needs the Google Sheet below): Account > Owner login > Rates >
  "Rate list sheet mein bhejein", then edit only the Price column of the "Rates" tab.
- **Salon details, new services or packages:** edit `data.js` and commit. The app updates by itself
  in a few minutes.
- **Google review button:** put your review link in `reviewUrl` in `data.js`.
- When you add a photo or other file, add it to the list in `sw.js` and raise the number in `CACHE`,
  so it also works offline.

## UPI payment

The "UPI Payment" page shows the salon's QR (`img/upi-qr.png`), the UPI ID with a copy button and a
button to save the QR. Money goes from the client's UPI app straight to the salon; the app does not
take or check payments, so confirm every payment in the salon's own UPI app. To change the account,
replace the QR picture and `upi` in `data.js` (an empty `id` hides the page).

## App features

Install on the home screen (Android and iPhone), works offline, share button, reminders,
change or cancel a booking, and a privacy page with a button that deletes the client's data from
the phone.

Every service has a photo and a "Details" sheet. The service pages have a "Menu" button, the cart
suggests a few services to add along, and for a home visit the client can attach their location.

## Service photos and "Details" text

- Which photo goes with which service: the `PHOTOS` list near the top of `app.js`, by the service's
  name as written in `data.js`. No two services in one list share a photo; if you rename a service
  in `data.js`, rename it in `PHOTOS` too. The pictures are in `img/p` (services) and `img/c`
  (categories); the bridal ones are the salon's own (`img/g2.jpg`, `g3.jpg`, `g5.jpg`).
- To use the salon's own photo, add the file and put its name in `PHOTOS` (or save it over the
  matching file, which changes every service that uses that file), then add it to `sw.js` and raise
  the number in `CACHE`.
- The short line under "Details" is `ABOUT` in `data.js`.

## Offer banner on Home

The banner at the top changes by itself, with a line under it that fills up. Its offers are built in
`bannerSlides()` in `app.js` from the real prices in `data.js`: offers added from the owner panel come
first, then the threading pass, bridal packages, the combo saving, and the lucky spin (or party makeup
for a client who has used the spin).

## Facial details and reviews

`facials.js` holds what the Details page of a facial shows. The Kanpeki, O3+ Shine & Glow and O3 Youthful (O3+ Anti Ageing kit) facials follow the brands' product
pages, with the brands' own product photos in `img/kit`; other facials show the general flow. Reviews: `REVIEWS` in `data.js` and the owner's sheet. Add only
reviews that real clients wrote and agreed to show.

## Saal bhar threading pass

One payment, then free threading (eyebrows, forehead, upper lip, full face) for 12 months. The page is
`#pass`: the first visit books the pass, later visits book a free slot. The price is the "1 Year
Membership" row of the Threading rate list. In `data.js`, `PASS = {on: false, ...}` hides the offer.
The app cannot check who has paid: confirm the pass from the salon's own records.

## Booking alarm

Account > Owner login > "Alarm chalu karein" rings the salon's phone for every new booking while the
app stays open there. It needs the Google Sheet below. Without it, a booking reaches the salon only
when the client presses Send in WhatsApp (both salon numbers have a button).

## Help chat

The "Help" tab answers client questions (rates, timing, address, booking, offers) in Hinglish. It
runs on the client's phone from `data.js`: no server, no key, no cost. It is an automatic helper,
not a general AI; anything it does not know goes to the salon on WhatsApp. Answers are in `help.js`.

## Slots and savings

- A client sends a preferred time. The salon confirms a free slot: in Account > Owner login
  (needs the Google Sheet below), or by replying on WhatsApp.
- Savings shown in the app are real package and combo savings from the rate list.
- For an extra app discount, set `offer` in `data.js`. It takes `off` rupees from bills of `min`
  or more. `off: 0` turns it off.

## Bookings in your own Google Sheet (free)

Open `sheet-setup.html` on the live site: it has the steps, a button that copies
`google-sheet/Code.gs` and a check for the web app link. The script makes the sheet itself and a
random owner password, kept in the sheet's "Password" tab, so no password is ever written in code
or in this public repository. Then put the web app link in `apiUrl` in `data.js`.

## Credits

Service photos: Pexels (free licence). Fonts: SIL Open Font License. See `CREDITS.txt`.
