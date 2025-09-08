# WatchTower Compliance & AML Automation POC

This repository contains a proof‑of‑concept (POC) implementation of **WatchTower** — an automated compliance and anti‑money‑laundering (AML) platform envisioned for the Iraqi fintech and banking sector. The goal of this POC is to demonstrate how key pieces of the proposed business idea (registration, transaction monitoring and reporting) could be wired together using modern web technologies.

The project consists of a simple Express back‑end that uses Firebase Admin SDK for data persistence, and a lightweight HTML/JavaScript front‑end. It is designed to be deployed on [Render](https://render.com) and managed via your own GitHub repository.

## Features

* **User Registration** – Create users via a `/api/register` endpoint backed by Firebase Authentication.
* **Transaction Recording** – Submit transactions via `/api/transaction`. Each transaction includes a sender, receiver, amount and optional description.
* **Automatic Flagging** – Transactions above a configurable threshold (10 000 by default) are flagged for further review.
* **Reporting** – Retrieve all flagged transactions via `/api/report` or list a user’s entire history via `/api/user/:uid/transactions`.
* **Self‑contained Front‑end** – A single HTML page with forms to register users, submit transactions and view flagged reports.

## Prerequisites

1. **Node.js** (v14 or later) and npm installed locally. Render’s default Node environment also supports this project.
2. **A Firebase project** with Firestore enabled. Generate a service account key via the Firebase console and download the JSON file. You’ve provided a key file named `watchtower-compliance-poc-firebase-adminsdk-fbsvc-4c7d7551b5.json` — keep it secret!
3. **GitHub & Render accounts** in order to push your code and deploy the service.

## Setup

1. **Clone or copy this repository.** If you generated the code with the assistant, download the ZIP and extract it locally.
2. **Place your service account key.** Copy your Firebase service account JSON file into the `server` directory and rename it to `serviceAccountKey.json`. This file contains sensitive credentials, so ensure it is **not committed to version control**. The `.gitignore` in this repo already ignores it.
3. **Install dependencies.** From the `server` directory run:

   ```bash
   npm install
   ```

4. **Run locally.** Still within the `server` directory, start the Express server:

   ```bash
   npm start
   ```

   The back‑end will listen on port `3001` by default. It also serves the contents of the `client` folder, so you can open [http://localhost:3001](http://localhost:3001) in your browser to access the front‑end.

5. **Try it out.**

   * Navigate to the **Register** section and create a user. Copy the returned UID.
   * Submit a **Transaction** using the UID you just created. Transactions over `10 000` will be flagged automatically.
   * Click **Refresh Report** to see any flagged transactions.

## Deploying to Render

Render can build and deploy your project directly from a GitHub repository. Follow these steps once you’ve pushed the code to your own repo:

1. **Create a new Web Service** in the Render dashboard and choose the option to “Build and deploy from Git repository.” Select your WatchTower POC repository.
2. **Choose the free tier** (or another tier if you need more resources).
3. **Set the build and start commands.** Render automatically installs dependencies defined in `package.json`. Use these values:

   * **Build command:** `npm install`
   * **Start command:** `node index.js`

4. **Add the Firebase service account.**

   - Upload your `serviceAccountKey.json` via the “Secret Files” section of your Render service. Name the secret file `/opt/render/project/src/server/serviceAccountKey.json` so that it matches the path expected by `index.js`.
   - Alternatively, you can base‑64 encode the key and store it in an environment variable, then parse it in your code. For simplicity, this POC uses a local file.

5. **Deploy.** Click “Create Web Service” and wait for Render to build and deploy your app. Once live, you can access it via the generated URL.

## Customising

This POC uses a very simple rule for suspicious activity: any transaction over 10 000 units is flagged. In a real system you would implement robust transaction monitoring and risk scoring based on patterns, historical data, user profiles and regulatory guidance. You can experiment by modifying the threshold in `server/index.js`.

Firebase Authentication is used here solely to create users; the client does not handle login or token‑based authorisation. For a production deployment you should integrate Firebase client SDKs on the front‑end to authenticate users and secure the API using ID tokens.

## Security Notice

The service account key provided (`serviceAccountKey.json`) grants administrative access to your Firebase project. **Never share or commit this file publicly.** In this repository it is ignored by `.gitignore`, and the deployment instructions recommend uploading it as a secret in Render rather than storing it in GitHub.

## License

This project is provided as a proof of concept under the MIT license. See [LICENSE](LICENSE) for details.