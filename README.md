# Campus Lost & Found (MERN)

MongoDB + Express + React (Redux Toolkit, Reactstrap, React Leaflet) + Node.
Course: CSSE4103 Full-Stack Web Development.

```
campus-lost-and-found/
├── server/   Express API + Mongoose models (userinfos, items) + seed.js + Dockerfile
├── client/   React app (Redux Toolkit, Reactstrap, Leaflet) + tests + Dockerfile
└── docker-compose.yml
```

---------------------------------------------------------------------
## 1. MongoDB Atlas (database)

1. Atlas -> **Database Access** -> add a database user (username + password).
2. Atlas -> **Network Access** -> add IP `0.0.0.0/0` (needed so Render can connect).
3. Atlas -> **Connect** -> Drivers: copy the cluster host, e.g. `cluster0.abcde.mongodb.net`.
   (The app builds the `mongodb+srv://` string itself from the values in `.env`.)

## 2. Run it on your computer

**Server**
```
cd server
cp .env.example .env        # then edit .env with your Atlas user, password, cluster host
npm install
npm run seed                # adds 5 users + 6 items (clears both collections first)
npm run dev                 # http://localhost:3001  (or: npm start)
```
Demo login after seeding: `student@university.edu` / `password123`

**Client** (second terminal)
```
cd client
cp .env.example .env        # REACT_APP_SERVER_URL=http://localhost:3001
npm install
npm start                   # http://localhost:3000
```

## 2b. Map area and OpenCage (place names)
The map opens on the Shinas area, cannot be moved away from it, and has a Map / Satellite switch.
**Area:** `client/.env` -> `REACT_APP_CAMPUS_LAT`, `REACT_APP_CAMPUS_LNG` (centre) and `REACT_APP_CAMPUS_RADIUS` (metres).
Default = the Shinas area, radius 10000 m. For the campus only: Google Maps -> right-click the middle of the campus ->
click the two numbers at the top of the menu -> write them in `.env` and use a radius like 700.
`server/.env` -> `CAMPUS_LAT`, `CAMPUS_LNG` (same numbers) are used by `npm run seed` to place the sample items.
If you import `sample-data/items.json` by hand, run `node sample-data/set-location.js <lat> <lng>` first.

**OpenCage (Activity 11):** when a point is chosen on the map, OpenCage reverse geocoding returns its place name
(city, region, country), for example "Shinas, Al Batinah North Governorate, Oman". It is saved with the item (`address`),
shown on the details page, and shown after "Items near me".
1. opencagedata.com -> Sign up -> Dashboard -> Geocoding API -> copy the API key.
2. `client/.env` -> `REACT_APP_OPENCAGE_API_KEY=your_key` (never upload `.env` to GitHub).
3. Restart `npm start` (the .env is only read at start). Without a key the app still works, but no place names are shown.
4. On Render add `REACT_APP_OPENCAGE_API_KEY` (and the `REACT_APP_CAMPUS_*` variables) to the static site, then Manual Deploy.
"Items near me" and "Use my current location" only work when you are inside the area. To test away from it
set `REACT_APP_RESTRICT_TO_CAMPUS=false` (then click the map to choose a place).

## 3. Tests (Vitest + React Testing Library, as in Activity 18)
```
cd client
npm install                 # installs vitest, jsdom, @testing-library/react ... (already in package.json)
npm test                    # watch mode, press q to quit  (use: npm test -- --run  for a single run)
npm run test:ui             # Vitest UI in the browser (answer "y" if it asks to install @vitest/ui)
```
Tests are in `client/Tests/` (23 test cases in 9 files): Vitest sanity check, Login, Register, ItemCard,
Developers page, distance calculation (location service) and the Redux items slice.
Only the test files are `.jsx`; the app files stay `.js`. `vitest.config.js` tells Vitest to read JSX inside `.js` files.

## 4. Docker (Activity 13)
Files: `client/Dockerfile`, `client/.dockerignore`, `server/Dockerfile`, `server/.dockerignore`, `docker-compose.yml` (main folder).
1. Install WSL (PowerShell as Administrator: `wsl --install`, then restart) and Docker Desktop; start Docker Desktop.
2. Make sure `server/.env` and `client/.env` exist (step 2). The `.env` files are not copied into the images
   (see the `.dockerignore` files); docker-compose passes their values to the containers.
3. From the main folder: `docker-compose up --build` (or `docker compose up --build`).
4. Client: http://localhost:3000, server: http://localhost:3001. Images and containers are visible in Docker Desktop.
5. Stop: Ctrl+C, then `docker-compose down`.
6. Docker Hub: `docker login`, then
   `docker tag lostfound-server:latest <dockerhub-user>/lostfound-server:latest`,
   `docker tag lostfound-client:latest <dockerhub-user>/lostfound-client:latest`,
   `docker push <dockerhub-user>/lostfound-server:latest`, `docker push <dockerhub-user>/lostfound-client:latest`.

## 5. GitHub
```
cd campus-lost-and-found
git init
git add .
git commit -m "Campus Lost & Found MERN project"
git branch -M main
git remote add origin https://github.com/<your-user>/<repo>.git
git push -u origin main
```
`.gitignore` already excludes `node_modules` and `.env` — check that no `.env` file is on GitHub.
The rubric lists "Client + Server": one repo with both folders is fine, but if your lecturer
wants two repos, push `client/` and `server/` separately the same way.

## 6. Deploy on Render
Deploy the **server first**, then the client.

**Server -> New + -> Web Service** (connect your GitHub repo)
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment variables: `DB_USER`, `DB_PASSWORD`, `DB_CLUSTER`, `DB_NAME`,
  `CLIENT_URL` (put a temporary value, you will fix it in step 3)
- (`PORT` is set by Render itself.)
- Copy the server URL, e.g. `https://lostfound-server.onrender.com`
- Open that URL: you should see "Campus Lost & Found API is running".

**Client -> New + -> Static Site** (same repo)
- Root Directory: `client`
- Build Command: `npm install && npm run build`
- Publish Directory: `build`
- Environment variable: `REACT_APP_SERVER_URL` = your server URL (no trailing slash)
- Redirects/Rewrites: add rule  Source `/*`  Destination `/index.html`  Action **Rewrite**
  (needed so refreshing a page like `/lost` works).

**Finish:** go back to the server service -> Environment -> set `CLIENT_URL` to the client URL
(e.g. `https://lostfound-client.onrender.com`, no trailing slash) -> save (it redeploys).

Notes: the free server sleeps after inactivity, so the first request can take ~1 minute —
open the live link before your presentation. Browsers only allow "Items near me" /
"Use my current location" on HTTPS (Render gives you HTTPS) or localhost.

## 7. Where each requirement is in the code
| Requirement | Where |
|---|---|
| React UI framework | Reactstrap + Bootstrap in `client/src/Components/*` |
| Redux Toolkit | `client/src/Store`, `client/src/Features/UserSlice.js`, `ItemSlice.js` |
| CRUD | Create `ItemForm.js` / Read `Home.js`, `ItemList.js` / Update `ItemForm.js`, `ItemDetail.js` / Delete `MyItems.js`, `ItemDetail.js` — API in `server/index.js` |
| Server-side validation/processing | `cleanItem()` in `server/index.js` |
| 2 collections, 5+ docs, Text/Number/Boolean/Date | `server/Models/*`, `server/seed.js` |
| Register + login | `Register.js`, `Login.js`, `/registerUser`, `/login` |
| Tests (4+) | `client/Tests/*.test.jsx`, `client/vitest.config.js` |
| Location-based service | `LocationPicker.js` (Geolocation + map), `Home.js` ("Items near me"), `utils/distance.js` |
| Containerization | `server/Dockerfile`, `client/Dockerfile`, `docker-compose.yml` |
| Developers page + references | `Components/Developers.js` (replace the example names!) |

Video reminder: the brief asks the screen recording to show the front-end interacting with MongoDB
(e.g. add an item in the app, then show the new document in Atlas -> Browse Collections).


## 8. Troubleshooting
- **"MongoDB connection error: Could not connect to any servers..."**
  1. Atlas -> Network Access -> add `0.0.0.0/0` (Allow access from anywhere) and wait 1-2 minutes until it is Active.
  2. Atlas -> Database: a free cluster that was unused can be paused; click Resume.
  3. Check `DB_USER`, `DB_PASSWORD`, `DB_CLUSTER` (host only) in `server/.env`, then restart the server.
  4. A university or office network can block port 27017: try a mobile hotspot, or turn off the VPN.
- **The map says you are outside the area, but you are in Shinas.** A computer without GPS finds its location from Wi-Fi/IP and can be
  wrong by kilometres. Press "Items near me": the message now shows the numbers your device reports. If they are close to Shinas, write them in
  `client/.env` as `REACT_APP_CAMPUS_LAT` / `REACT_APP_CAMPUS_LNG` (or increase `REACT_APP_CAMPUS_RADIUS`) and restart `npm start`.
  A phone with GPS is more exact. To test without this limit set `REACT_APP_RESTRICT_TO_CAMPUS=false`.
