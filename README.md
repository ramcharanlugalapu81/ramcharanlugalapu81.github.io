# Ram Charan Lugalapu — Portfolio

Full-stack developer portfolio for **Ram Charan Lugalapu** (CSE, SRM Institute of Science and Technology).

- **Frontend:** HTML, CSS, JavaScript — animated TVA-style welcome screen, responsive hero, icon skill grid, projects, education/certificates, and contact form.
- **Backend:** Node.js + Express API in [`backend/`](backend/) with `GET /api/health` and validated, rate-limited `POST /api/contact` message storage (optional SMTP email notifications).

## Live links

- GitHub: https://github.com/ramcharanlugalapu81
- LinkedIn: https://www.linkedin.com/in/ram-charan-lugalapu-01381433a/
- WillGuard: https://github.com/ramcharanlugalapu81/WillGuard
- DineDirect: https://github.com/ramcharanlugalapu81/Dinedirect

## Run locally

Frontend only — open `index.html` in a browser, or serve statically.

Full stack (frontend + backend API):

```bash
cd backend
npm install
npm start        # http://localhost:3000
```

Copy `backend/.env.example` to `backend/.env` to configure the port, CORS origin, and optional SMTP email notifications.

## Deploy

- **Frontend:** GitHub Pages (repo root on `main`).
- **Backend:** one-click Render blueprint via [`render.yaml`](render.yaml) — connect the repo on render.com, then set `BACKEND_URL` in `script.js` to the Render service URL so the GitHub Pages frontend posts messages to the backend. Until then, the contact form automatically falls back to opening the visitor's mail app.
