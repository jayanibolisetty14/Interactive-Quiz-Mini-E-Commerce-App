🛒 Desk & Study Shop

A responsive mini e-commerce demo built with vanilla HTML, CSS and JavaScript. Products are rendered from a JavaScript array, and the shopping cart supports adding, changing quantities, removing items, totals with delivery and discount rules, and a demo-only checkout preview.

Features
Dynamic rendering: the catalogue and cart are generated from a products array, with no hand-written product HTML
Working cart: add to cart, increase or decrease quantity, remove an item, clear the cart
Live totals: item count, subtotal, discount, delivery fee and grand total
Checkout preview: a modal <dialog> summarising the order, clearly labelled as a demonstration
Persistence: the cart is saved in localStorage and survives a page reload
Category filter for the catalogue
Responsive: two-column layout on desktop, stacked on tablet, card-style cart rows on phones
Accessible: labelled buttons, live-updating cart count, visible keyboard focus, reduced-motion support
Tech stack
Layer	Technology
Structure	HTML5 (<dialog> element)
Styling	CSS3 (Grid, Flexbox, custom properties, media queries)
Logic	JavaScript ES6 (reduce, filter, find, map, localStorage)

Project structure
desk-study-shop/
├── index.html   # page structure and checkout dialog
├── styles.css   # responsive styling
├── app.js       # data, cart state, totals, rendering, events
└── README.md
How totals are calculated

Prices are stored as numbers and formatted only when displayed, using toLocaleString('en-IN', { style: 'currency', currency: 'INR' }).

Value	Rule
Subtotal	reduce over the cart, summing price × quantity (products are looked up by id, not array position)
Discount	10% of the subtotal when the subtotal is ₹2,000 or more
Delivery	₹40 when the subtotal is above ₹0 and below ₹500, otherwise free
Grand total	subtotal − discount + delivery

Example: 3 × Notebook (₹120) + 1 × Pen Pack (₹80) = ₹440 subtotal, plus ₹40 delivery = ₹480.

How it works
The cart is an object keyed by product id, for example { "1": 3, "2": 1 }.
Every change goes through update(), which saves to localStorage and re-renders the cart.
A single delegated click listener handles every button, using data-action and data-id attributes.
Saved cart data is validated on load, so corrupt or outdated data cannot break the app.
Testing checklist
[x] Items come from a data array
[x] Add, change quantity and remove all work
[x] Totals, discount and delivery rules are correct
[x] Removing the last item shows the empty-cart message
[x] The cart survives a reload
[x] The checkout preview is clearly a demo and asks for no payment details
[x] Layout works on phones
Possible improvements
Coupon codes
Search box and sort by price
Real product images
A backend with a database for products and orders


