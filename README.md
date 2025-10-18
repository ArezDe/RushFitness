# FitnessApp - Deploy to GitHub and Render

This repository contains a React client and a Node/Express server. Follow these steps to publish to GitHub and deploy on Render.

## 1) Push to GitHub

Prerequisites:
- A GitHub account
- A new empty repository created on GitHub (no README/license/gitignore)

Steps:
1. In this project directory, run these commands replacing YOUR_GITHUB_USERNAME and REPO_NAME:
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/REPO_NAME.git
   git push -u origin main

If the remote already exists and you want to change it:
   git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/REPO_NAME.git
   git push -u origin main

## 2) Deploy the Server to Render

Create a new Web Service on Render:
- Service type: Web Service
- Build command: npm install
- Start command: npm start
- Root directory: server

Environment Variables (Render > Settings > Environment):
- MONGODB_URL = your MongoDB connection string
- JWT = your JWT secret
- PORT = 8080

Make sure CORS is enabled (it is in this server). The server will be at a URL like: https://your-server.onrender.com

Uploads are stored on the filesystem (server/uploads). On Render's free plan, filesystem is ephemeral. Profile images may not persist across deploys or restarts. Consider using persistent storage (Render Disk) or a cloud storage service (e.g., S3) for production.

## 3) Deploy the Client to Render (Static Site)

Create a new Static Site on Render:
- Build command: npm install && npm run build
- Publish directory: client/build
- Root directory: client

Environment Variables (Render > Static Site > Settings > Environment):
- REACT_APP_API_BASE_URL = https://your-server.onrender.com/api

This ensures the client calls your deployed server.

## 4) Local Development

- Server:
  cd server
  npm install
  npm run dev

- Client:
  cd client
  npm install
  npm start

By default, the client will use REACT_APP_API_BASE_URL if set; otherwise it will fall back to http://localhost:8080/api.

## 5) Notes

- Do not commit .env files. Secrets are already ignored by .gitignore. Set them via Render environment variables.
- If you change environment variables on Render, redeploy services to apply them.
- If avatar images do not display, ensure API origin is correctly derived from REACT_APP_API_BASE_URL and that server serves /uploads publicly.
