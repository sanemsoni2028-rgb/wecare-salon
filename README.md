# We Care Salon app

Booking app of We Care Salon & Cosmetology Centre, Ashiyana, Lucknow.

**App link:** https://sanemsoni2028-rgb.github.io/wecare-salon/

## Change rates or details

Edit `data.js` (salon details and all rates) and commit. The app updates by itself in a few minutes.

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

Steps are written at the top of `google-sheet/Code.gs`. This repository is public: type your
owner password only in Google Apps Script, never in this file.

## Credits

3D stickers: Microsoft Fluent Emoji (MIT). See `CREDITS.txt`.
