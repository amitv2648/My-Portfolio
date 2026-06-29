# My Portfolio

A customizable React + Vite portfolio with:

- Theme toggle
- GitHub activity and stats
- Contact form with email backend
- Resume download

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy the environment file:
   ```bash
   copy .env.example .env
   ```

3. Update `.env` with your SMTP settings.

4. Add your resume file to the project root as `resume.pdf` or update `src/data.js`.

5. Run locally:
   ```bash
   npm run dev:all
   ```

## Customize

- `src/data.js` — profile content, resume URL, GitHub username, projects, skills, experience
- `src/App.jsx` — page structure and feature layout
- `src/styles.css` — colors, spacing, typography

## Deploy

### Static frontend only

If you want only the static portfolio without backend support, build and deploy `dist`.

### Full site with backend

Use a Node-friendly host and set environment variables for SMTP.

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `CONTACT_TO_EMAIL`

### Notes

- The resume download uses `src/data.js` `resumeUrl`.
- GitHub activity will appear when `profile.githubUsername` is set.
