# MyContacts (frontend)

A contacts manager: register, log in, then add, edit and delete your contacts. Built with React, Vite, Tailwind CSS and React Router; talks to the MyContacts Node.js/Express API (hosted on Render) through Axios with a JWT.

## Features

- Search across name, email, phone (any format), company, notes and tags
- Filters: favorites, upcoming birthdays (30 days), "catch up" (not contacted in 90 days), relationship, company, city and tags
- Sort by name, recently added/updated, next birthday or longest since last contact
- Stats at the top (click one to filter), CSV export of the contacts shown
- Per contact: two phones, website, LinkedIn, relationship, birthday, address, tags, notes and last-contacted date
- Tap-to-call / tap-to-email, copy buttons, one-click "Contacted today" and favorite toggle

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

The API address is set in `src/api.js`.

## Deploy (Vercel)

Import the repo and keep the Vite defaults. `vercel.json` sends every path to `index.html`, so refreshing `/dashboard` works instead of showing a 404.

Note: the API runs on Render's free plan, so the first request after a while can take ~30 seconds while it wakes up.
