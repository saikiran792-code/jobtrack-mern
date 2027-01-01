# JobTrack client

React 19 and Vite client for the Express API in `../server`.

## Configure and run

```sh
npm install
```

Copy `.env.example` to `.env.local` and set `VITE_API_URL` to the Render API origin. The default in the client code is `http://localhost:5000`.

Start the API from `../server` with `npm run dev`, then start the client here:

```sh
npm run dev
```

The API allows the Vite origin (`http://localhost:5173` by default) and the deployed origin set in its `FRONTEND_URL` environment variable.

## Checks

```sh
npm run build
npm run lint
```

The bearer token is kept in browser session storage and removed when the session ends or the API rejects it. The application does not store credentials or mock API results.
