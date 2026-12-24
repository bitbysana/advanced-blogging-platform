# Advanced Blogging Platform

A blogging platform with user accounts, posts, categories and comments that appear in real time. The front end is a React app written in TypeScript. The back end is a Django REST Framework API with WebSockets through Django Channels.

In the interface the product is called Marginalia, a placeholder name for the demo.

## Features

**Accounts**

- Register, log in, log out, change password
- JWT access tokens with rotating refresh tokens and a blacklist
- Profile editing with a photo, and a public page for every author

**Posts**

- Markdown editor with a formatting toolbar and live preview
- Drafts, categories, tags, cover images and reading time
- Search, filters, sorting and pagination
- Likes, bookmarks and a dashboard to manage your own posts

**Comments**

- Comments and replies appear for everyone reading the post, without a reload
- A hint shows when somebody is typing
- If the socket drops, the page checks for new comments every few seconds and reconnects by itself

**Interface**

- Bottom navigation and reachable actions on phones, a side rail on wide screens
- Light, dark and system themes
- Text size setting from 90 to 200 percent

## Security

- Only authors can change their posts. Post authors and staff can remove comments.
- Markdown is rendered and sanitised on the server with an allow list of tags.
- Uploads are limited to 5 MB JPEG, PNG and WebP files and are encoded again, which removes metadata.
- Login, registration, comments and uploads are rate limited.
- WebSocket connections are checked for origin, and tokens travel in the subprotocol header, not in the address.
- Production settings force HTTPS, HSTS and secure cookies, and limit the API docs to staff.

Tokens are kept in local storage. If you need stricter protection, move the refresh token to an HTTP-only cookie.

## Stack

| Part      | Technology                                                          |
| --------- | ------------------------------------------------------------------- |
| Front end | React 19, TypeScript, Vite, TanStack Query, React Router, SCSS      |
| Back end  | Django 5.2, Django REST Framework, Simple JWT, Channels, Daphne     |
| Data      | SQLite in development, PostgreSQL and Redis in production           |
| API docs  | drf-spectacular                                                     |

## Run the back end

Python 3.13 was used for testing.

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Change both keys in `.env`. `seed_demo` creates demo authors, posts, comments and cover art, then prints an account you can log in with. Use `createsuperuser` for the admin.

| Address                                  | What it is        |
| ---------------------------------------- | ----------------- |
| http://localhost:8000/api/swagger-docs/  | Interactive docs  |
| http://localhost:8000/api/redoc/         | Reference docs    |
| http://localhost:8000/admin/             | Django admin      |

## Run the front end

Node.js 20.19 or newer is required.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To use another API address, copy `.env.example` to `.env` and change `VITE_API_URL`.

## Tests and checks

```bash
cd backend && python manage.py test
cd frontend && npm run lint && npm run build
```

## Production

Set `DJANGO_SETTINGS_MODULE=config.settings.production` and fill in the rest of `.env`:

| Variable                | Purpose                                                        |
| ----------------------- | -------------------------------------------------------------- |
| `DJANGO_SECRET_KEY`     | Django signing key                                             |
| `SIGNING_KEY`           | Key for the JWT tokens                                         |
| `ALLOWED_HOSTS`         | Host names of the API                                          |
| `CORS_ALLOWED_ORIGINS`  | Front end origins, also used for the WebSocket origin check    |
| `CSRF_TRUSTED_ORIGINS`  | Origins allowed to use the admin forms                         |
| `DATABASE_URL`          | For example `postgres://user:password@host:5432/blog`          |
| `REDIS_URL`             | Used by the channel layer and the rate limits                  |
| `TRUSTED_PROXIES`       | Number of reverse proxies in front of the app                  |

```bash
python manage.py migrate
python manage.py collectstatic
daphne -b 0.0.0.0 -p 8000 config.asgi:application
```

Put a reverse proxy with HTTPS in front. It has to forward WebSocket upgrades, set `X-Forwarded-Proto` and serve the `media` folder.

## Structure

```
backend/
  apps/
    core/          custom user model, manager and admin
    blog/
      api/         serializers, views, filters, permissions, urls
      demo/        demo text and generated cover art
      management/  seed_demo command
      managers/    post queries
      models/      category, post, comment
      realtime/    WebSocket consumer and events
      tests/
      utils/       Markdown, images, slugs
  config/
    auth/          JWT for HTTP and WebSockets
    settings/      base, authentication, development, production
    utils/         response format and error handler
  constants.py
frontend/
  src/
    api/           Axios client, session, comment stream
    assets/        design tokens and base styles
    components/
    hooks/
    pages/
    repositories/  one file for each API resource
    types/
    utils/
```
