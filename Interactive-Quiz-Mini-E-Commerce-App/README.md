# Desk & Study Shop: Mini E-Commerce App

Project 05 | Fullstack Web Development. **Option chosen: Mini shop with a working cart.**

## Run it
1. Unzip and open the folder in VS Code (`File > Open Folder`).
2. Install the **Live Server** extension, right-click `index.html`, choose **Open with Live Server**.
   (Or simply double-click `index.html`; no build step or dependencies are needed.)

## Files
- `index.html`: page structure and the checkout `<dialog>`
- `styles.css`: responsive styling (tablet and phone layouts)
- `app.js`: data array, cart state, totals, rendering, events

## How totals are calculated
- Prices are stored as **numbers** and formatted only for display with `toLocaleString('en-IN', {style:'currency', currency:'INR'})`.
- **Subtotal** = `reduce` over the cart, adding `price × quantity` (products found by **id**).
- **Discount** = 10% of subtotal when subtotal is ₹2,000 or more.
- **Delivery** = ₹40 when subtotal is above 0 and below ₹500, otherwise free.
- **Grand total** = subtotal − discount + delivery.

## Requirements checklist
- [x] 10 made-up products rendered from a JS array (no hand-written product HTML)
- [x] Add to cart, increase/decrease quantity, remove item, clear cart
- [x] Item count and totals with delivery and discount rules
- [x] Friendly empty-cart message; removing the last item works
- [x] Checkout preview in a `<dialog>`, clearly labelled as a demo, no payment details requested
- [x] Cart saved in `localStorage` and survives reload (corrupt data is handled safely)
- [x] Responsive layout (cart table becomes cards on phones)
- [x] Bonus: category filter, toast messages, keyboard and screen-reader friendly buttons

## Manual test list
1. Add several items, change quantities, remove one.
2. Reach ₹500 (delivery becomes free) and ₹2,000 (10% discount appears).
3. Remove everything: the empty-cart message returns.
4. Reload the page: the cart is still there.
5. Open Checkout preview, confirm demo order: cart clears, nothing is charged.
