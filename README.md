# Geetanjali Canteen Billing

Beginner Node.js assignment using HTML, basic CSS, Node.js HTTP and file system modules. No third-party packages.

## Run
1. Install Node.js (18 or newer recommended).
2. Open this folder in VS Code and open its terminal.
3. Run `node server.js` (or `npm start`).
4. Open http://localhost:3000 in a browser.

## Files
- `index.html`: input form.
- `server.js`: receives the form, calculates the bill, saves the order and returns the bill page at `/bill`.
- `orders.json`: local order data (created automatically if missing).
- `package.json`: optional npm start command.

## Test
Enter Ravi Kumar, biryani 2, dosa 0, tea 1. Expected subtotal ₹255, GST ₹12.75, total ₹267.75. Check orders.json for the saved order. Try an empty order to see validation. Stop the server with Ctrl+C. Use only sample names. The JSON file is excluded from Git by .gitignore.
