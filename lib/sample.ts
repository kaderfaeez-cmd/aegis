/** A snippet with real, review-worthy problems (SQLi, no error handling, ==, etc.). */
export const SAMPLE_CODE = `const express = require('express');
const app = express();

// in-memory cache, never cleared
let cache = {};

app.get('/user', (req, res) => {
  const id = req.query.id;
  const query = "SELECT * FROM users WHERE id = " + id;

  db.query(query, function(err, rows) {
    if (cache[id] == undefined) {
      cache[id] = rows;
    }
    res.send(rows[0]);
  });
});

app.get('/price', (req, res) => {
  let total = 0;
  for (var i = 0; i < req.query.items.length; i++) {
    total += req.query.items[i].price * req.query.items[i].qty;
  }
  res.send('Total: ' + total);
});

app.listen(3000);`;

export const SAMPLE_LANG = "JavaScript";
