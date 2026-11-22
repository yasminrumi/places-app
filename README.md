# Places App – Phase 1 / 3

Continues the Places App code from class (Day 1 + Day 2 with ESLint).
Uses the class **server** (`/api/places`, `/api/login`, `/api/users`) through `VITE_SERVER_URL` in `.env`.

## Features

1. **List and map are linked.** Clicking a place in the list turns its marker red and moves the map to it.
   Clicking a marker highlights the place in the list and scrolls to it.
2. **Login / registration form** (`LoginForm.tsx`). Login uses `POST /api/login`; register uses `POST /api/users` and then logs in.
   The received user and **token are stored in local storage** (key `user`), so the login survives a page reload.
3. **Add a new place** – only when logged in. Click **+ Add** or simply **click on the map** to add a place at that spot.
   The token is sent as `Authorization: Bearer <token>`. If the server answers 401 (invalid token), the user is logged out and asked to log in again.
4. **Responsive layout.** Mobile: map on top and list below, full-screen forms. Desktop: list on the left, map on the right.
5. Extra features:
    - Styles with **react-bootstrap**
    - **Edit** existing places (`PUT /api/places/:id`)
    - **Delete** existing places (`DELETE /api/places/:id`)
    - Edit / Delete buttons are shown only for your own places (the server also checks this).

## Files

```
src/
├── App.tsx                  state, login/logout, add/edit/delete
├── api.ts                   all fetch calls to the server + local storage
├── types.ts                 Place, User, PlaceInput (same field names as the server)
├── index.css                responsive layout + marker colours
└── components/
    ├── PlaceList.tsx        list of places
    ├── PlacesMap.tsx        Leaflet map with markers
    ├── LoginForm.tsx        login / register form
    └── PlaceForm.tsx        add / edit form
```

## Running

1. Start the class server (MariaDB must be running and the `placesapp` database must exist):

    ```sh
    cd server
    npm install
    npm run dev
    ```

2. Start this app:

    ```sh
    npm install
    npm run dev
    ```

`.env` contains `VITE_SERVER_URL = http://localhost:3000`.

`npm run lint` passes with the class ESLint rules (4 spaces, single quotes, semicolons).

## Next steps (ideas)

- Query only places that fit on screen (the server would need a new route, e.g. using `getPlaceWithinDistance` in `db.ts`)
- Show the owner's name in the list
- Search places by name
