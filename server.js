const http = require('http');
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, 'orders.json');
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, '[]');
const menu = [
    { key: 'biryani', name: 'Veg biryani', price: 120 },
    { key: 'dosa', name: 'Masala dosa', price: 60 },
    { key: 'tea', name: 'Tea', price: 15 }
];

// Escape user text before displaying it in HTML.
function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    if (req.method === 'GET' && req.url === '/') {
        res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
    } else if (req.method === 'POST' && req.url === '/bill') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            const form = new URLSearchParams(body);
            const student = (form.get('student') || '').trim();
            let subtotal = 0;
            let rows = '';
            const items = [];

            for (const item of menu) {
                const value = form.get(item.key);
                const qty = value === null || value.trim() === '' ? NaN : Number(value);
                if (!Number.isInteger(qty) || qty < 0 || qty > 99) {
                    res.statusCode = 400;
                    return res.end('Enter quantities from 0 to 99. <a href="/">Try again</a>');
                }
                if (qty > 0) {
                    const amount = qty * item.price;
                    subtotal += amount;
                    items.push({ name: item.name, qty, amount });
                    rows += `<p>${item.name} × ${qty} <span>₹${amount.toFixed(2)}</span></p>`;
                }
            }
            if (!student || subtotal === 0) {
                res.statusCode = 400;
                return res.end('Enter a student name and select at least one item. <a href="/">Try again</a>');
            }

            // Calculate the bill and save it to a local JSON file.
            const gst = Number((subtotal * 0.05).toFixed(2));
            const total = Number((subtotal + gst).toFixed(2));
            try {
                const orders = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
                const id = 'ORD-' + (1001 + orders.length);
                orders.push({ id, student, items, subtotal, gst, total });
                fs.writeFileSync(dataFile, JSON.stringify(orders, null, 2));
                res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1"><title>Bill</title>
                <style>body{font-family:Arial;background:#f3f4f6;margin:30px 12px} main{max-width:360px;margin:auto;background:white;padding:22px;border:1px solid #ddd;border-radius:8px} span{float:right} p{line-height:1.5} a{color:#2456a6}</style>
                </head><body><main><h2>Bill ${id}</h2><p>${escapeHtml(student)}</p>
                ${rows}<hr><p>Subtotal <span>₹${subtotal.toFixed(2)}</span></p>
                <p>GST 5% <span>₹${gst.toFixed(2)}</span></p><hr>
                <p><strong>Total <span>₹${total.toFixed(2)}</span></strong></p>
                <p style="color:green">✓ Order saved</p><a href="/">New order</a></main></body></html>`);
            } catch (error) {
                res.statusCode = 500;
                res.end('Unable to save the order.');
            }
        });
    } else {
        res.statusCode = 404;
        res.end('Page not found');
    }
});
server.listen(3000, () => console.log('Canteen running at http://localhost:3000'));
