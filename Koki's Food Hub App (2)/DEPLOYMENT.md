# Deployment guide

This repository contains a Vite React frontend and a small PHP backend. Below are steps and options for publishing the frontend on GitHub Pages and deploying the backend as a container (so many people can use it).

1) Push this repository to GitHub
- Create a new repository on GitHub (or use an existing one).
- From your local repo root run:

```powershell
# replace <your-remote-url> with the GitHub repo HTTPS/SSH URL
git remote add origin <your-remote-url>
git branch -M main
git push -u origin main
```

2) Frontend (GitHub Pages)
- The included workflow `.github/workflows/frontend-pages.yml` builds the frontend located in `Koki's Food Hub App (2)` and publishes the `build` output to GitHub Pages.
- Requirements: the `Koki's Food Hub App (2)/package.json` must have a `build` script (Vite default is `vite build`).
- Build-time API configuration: the workflow passes a build-time environment variable `VITE_API_BASE` from the repository secret `BACKEND_URL` (if you set it). If you want the published frontend to call your hosted backend, add a repository secret named `BACKEND_URL` whose value is the public backend root URL (for example `https://api.example.com`).
- After pushing, GitHub Actions will run and publish to the repository's Pages site. You can check the Pages URL under repository Settings → Pages.

3) Backend (Container image → host anywhere)
- The backend has a `Dockerfile` at `backend/koki-api/Dockerfile` and a workflow `.github/workflows/backend-image.yml` which builds the Docker image and pushes it to GitHub Container Registry (GHCR).
- Workflow notes:
  - It runs on push to `main` or via manual workflow dispatch.
  - It uses the default `GITHUB_TOKEN` to push to GHCR. Make sure GitHub package permissions allow `packages: write` for Actions (repo settings).

4) Hosting the backend image
- Several options to run the container so your site is publicly available:
  - Render (recommended): create a new Web Service and configure it to deploy from the GHCR image `ghcr.io/<your-org-or-username>/kokis-food-hub-backend:latest` (or connect the GitHub repo and point Render to the Dockerfile).
  - Fly.io: create an app and deploy using the image or their CLI; see `flyctl` docs.
  - Railway: can deploy from a Docker image or from GitHub repository.
  - Others: DigitalOcean App Platform, AWS ECS, Google Cloud Run.

5) Environment / secrets
- If your backend needs environment variables (e.g. to allow different JWT secrets in production), configure them on your hosting provider (Render/RAilway/Fly) instead of in the repo.

6) Useful commands & notes
- To build the frontend locally:

```powershell
cd "Koki's Food Hub App (2)"
npm ci
npm run build
```

- To build the backend image locally:

```powershell
cd backend/koki-api
docker build -t kokis-food-hub-backend:local .
docker run -p 8080:80 kokis-food-hub-backend:local
# then open http://localhost:8080
```

7) I can help with anything next:
- Push the repo to GitHub for me (give me the remote URL and confirm), and I can open a PR to adjust workflows/branch names.
- Or, if you prefer, I can create a Render service (I will need a Render API key and service setup — I cannot create external cloud resources without your credentials).

If you want I can also add a tiny health-check endpoint and update the frontend's API base URL based on environment variables so the deployed frontend points to your public backend automatically.
# Deployment guide

This repository contains a Vite React frontend and a small PHP backend. Below are steps and options for publishing the frontend on GitHub Pages and deploying the backend as a container (so many people can use it).

1) Push this repository to GitHub
- Create a new repository on GitHub (or use an existing one).
- From your local repo root run:

```powershell
# replace <your-remote-url> with the GitHub repo HTTPS/SSH URL
git remote add origin <your-remote-url>
git branch -M main
git push -u origin main
```

2) Frontend (GitHub Pages)
- The included workflow `.github/workflows/frontend-pages.yml` builds the frontend located in `Koki's Food Hub App (2)` and publishes the `build` output to GitHub Pages.
- Requirements: the `Koki's Food Hub App (2)/package.json` must have a `build` script (Vite default is `vite build`).
- After pushing, GitHub Actions will run and publish to the repository's Pages site. You can check the Pages URL under repository Settings → Pages.

3) Backend (Container image → host anywhere)
- The backend now has a `Dockerfile` at `backend/koki-api/Dockerfile` and a workflow `.github/workflows/backend-image.yml` which builds the Docker image and pushes it to GitHub Container Registry (GHCR).
- Workflow notes:
  - It runs on push to `main` or via manual workflow dispatch.
  - It uses the default `GITHUB_TOKEN` to push to GHCR. Make sure GitHub package permissions allow `packages: write` for Actions (repo settings).

4) Hosting the backend image
- Several options to run the container so your site is publicly available:
  - Render (recommended): create a new Web Service and configure it to deploy from the GHCR image `ghcr.io/<your-org-or-username>/kokis-food-hub-backend:latest` (or connect the GitHub repo and point Render to the Dockerfile).
  - Fly.io: create an app and deploy using the image or their CLI; see `flyctl` docs.
  - Railway: can deploy from a Docker image or from GitHub repository.
  - Others: DigitalOcean App Platform, AWS ECS, Google Cloud Run.

5) Environment / secrets
- If your backend needs environment variables (e.g. to allow different JWT secrets in production), configure them on your hosting provider (Render/RAilway/Fly) instead of in the repo.

6) Useful commands & notes
- To build the frontend locally:

```powershell
cd "Koki's Food Hub App (2)"
npm ci
npm run build
```

- To build the backend image locally:

```powershell
cd backend/koki-api
docker build -t kokis-food-hub-backend:local .
docker run -p 8080:80 kokis-food-hub-backend:local
# then open http://localhost:8080
```

7) I can help with anything next:
- Push the repo to GitHub for me (give me the remote URL and confirm), and I can open a PR to adjust workflows/branch names.
- Or, if you prefer, I can create a Render service (I will need a Render API key and service setup — I cannot create external cloud resources without your credentials).

If you want I can also add a tiny health-check endpoint and update the frontend's API base URL based on environment variables so the deployed frontend points to your public backend automatically.
