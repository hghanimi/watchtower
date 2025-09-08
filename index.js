// Entry point for Render
//
// Render’s default Node start command is `node index.js`. Since the
// WatchTower POC lives inside the `server` directory, this file simply
// imports and executes the server. If you run `npm start` instead,
// package.json will start the server directly via the configured script.

require('./server/index.js');