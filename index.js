require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const url = require('url');
const dns = require('dns');
const validUrl = require('valid-url');
const urlDatabase = {};
let idCounter = 1;

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

//body parsing
app.use(express.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

//shorturl
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  // Validate
  if (!validUrl.isWebUri(originalUrl)) {
    return res.json({ error: 'invalid url' });
  }

  // Extract hostname for DNS lookup
  const hostname = new URL(originalUrl).hostname;

  dns.lookup(hostname, (err, address) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    // Store in our "database"
    const shortUrl = idCounter++;
    urlDatabase[shortUrl] = originalUrl;

    res.json({
      original_url: originalUrl,
      short_url: shortUrl
    });
  });
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
