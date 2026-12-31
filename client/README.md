# JobTrack client

React 19 and Vite client for the Express API in `../server`.

## Configure and run

```sh
npm install
```

Copy `.env.example` to `.env.local` and set `VITE_API_URL` to the API origin. The default is `http://localhost:5000`.

Start the API from `../server` with `npm run dev`, then start the client here:

```sh
npm run dev
```

The API's `CLIENT_ORIGIN` must allow the Vite origin (`http://localhost:5173` by default). Set this in the backend environment before using the browser app.

## Checks

```sh
npm run build
npm run lint
```

The bearer token is kept in browser session storage and removed when the session ends or the API rejects it. The application does not store credentials or mock API results.
