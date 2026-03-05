# Cloud Deployment Checklist (Vercel + Render + Ngrok)

I have updated your React code to support cloud deployment! It now looks for an environment variable named `VITE_PROXY_URL` before falling back to `localhost`. 

Follow these steps exactly to get your application live on the public internet.

---

## Phase 1: Expose your local GeoServer
Your database and map data (GeoServer) live on your laptop. We will use Ngrok to create a secure tunnel.

1. Download and install [Ngrok](https://ngrok.com/download) if you haven't already.
2. Open a terminal and run:
   ```bash
   ngrok http 8080
   ```
3. Ngrok will print a "Forwarding" secure URL like `https://a1b2c3d4.ngrok-free.app`.
4. **Copy this URL.** This is your new public GeoServer URL! Do not close the terminal.

---

## Phase 2: Push Your Code to GitHub
Both Render and Vercel pull your code directly from GitHub.

1. Open a terminal in `e:\sem6\GNR629\project 1\new`.
2. Run these commands:
   ```bash
   git init
   git add .
   git commit -m "Initial commit for GNR629 Project 1"
   ```
3. Go to [GitHub.com](https://github.com/new), create a new public repository.
4. Follow GitHub's instructions to push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

---

## Phase 3: Deploy Backend Proxy (Render)
Render will host the Node.js CORS proxy.

1. Go to [Render.com](https://render.com/) and create a free account.
2. Click **New +** -> **Web Service**.
3. Connect your GitHub account and select your new repository.
4. Fill out the settings:
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
5. Click **Deploy**.
6. Render will give you a public URL (e.g., `https://gnr629-proxy.onrender.com`).
7. **Copy this URL.** This is your proxy backend!

---

## Phase 4: Deploy Frontend (Vercel)
Vercel will host the React website.

1. Go to [Vercel.com](https://vercel.com/) and create a free account.
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. **IMPORTANT**: Open the "Framework Preset" settings and ensure Vercel detects **Vite**.
5. **IMPORTANT**: Open the "Root Directory" settings and set it to `client`.
6. Open the **Environment Variables** section and add:
   - Name: `VITE_PROXY_URL`
   - Value: The URL you copied from Render (e.g., `https://gnr629-proxy.onrender.com/proxy`)
7. Click **Deploy**.

---

## 🚀 You are Live!
1. Go to your Vercel URL.
2. In the "Server URL" box, paste your **Ngrok URL** (e.g., `https://a1b2c3d4.ngrok-free.app/geoserver/wms`).
3. Click "Get Capabilities" and watch your map load globally!
