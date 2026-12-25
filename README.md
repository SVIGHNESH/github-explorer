# GitHub Explorer

Look up any GitHub user and see what they have built, and for how long.

Each repository is drawn as a line from the day it was created to its last push, coloured by its main language.
You can filter by name, language or forks, and sort by last push, stars, age or name.

![A profile with its repository timeline](docs/screenshot.png)

## Tech stack

| Part     | Built with                                      |
| -------- | ----------------------------------------------- |
| Backend  | Java 21, Spring Boot 4, Caffeine cache, Maven   |
| Frontend | React 19, TypeScript, Vite, plain CSS           |
| Tests    | JUnit, MockMvc and MockRestServiceServer, Vitest |
| Data     | [GitHub REST API](https://docs.github.com/rest) |

## Run it locally

You need Java 21 or newer, Node.js 22.12+, 24 or 26, and pnpm (`npm install -g pnpm`).
Maven is not required, because the project includes its wrapper.

Start the backend on port 8080:

```bash
cd backend
./mvnw spring-boot:run
```

Start the frontend in a second terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

Then open http://localhost:5173.

### Or with Docker

```bash
docker build -t github-explorer .
docker run --rm -p 8080:8080 github-explorer
```

Then open http://localhost:8080.

### Raise the request limit (optional)

GitHub allows 60 requests per hour without a token, and one lookup uses 1 to 4 of them.
Set `GITHUB_TOKEN` before starting the backend to raise that to 5,000.
The token needs no permissions, and it never leaves the backend.

## How it works

```
React app  ->  GET /api/users/{username}  ->  Spring Boot  ->  GitHub API
```

The frontend makes one request, and the backend gathers the profile, repositories and language counts for it.

- **Caching:** each profile is kept for 5 minutes, and simultaneous lookups of the same user share one GitHub call.
- **Large accounts:** the backend reads the 300 most recently pushed repositories, and the page says so when there are more.
- **Loading:** a placeholder with the same layout as the result is shown, and an outdated request is cancelled when you search again.
- **Shareable links:** the username is kept in the URL, so Back, Forward and refresh work.

### Errors

The backend answers with a problem response ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)) that carries a `code`, and the frontend shows a message for each one.

| Code                 | Status | When                                                      |
| -------------------- | ------ | --------------------------------------------------------- |
| `INVALID_USERNAME`   | 400    | The text can't be a GitHub username                       |
| `USER_NOT_FOUND`     | 404    | No such user                                              |
| `RATE_LIMITED`       | 429    | GitHub's limit is used up, with `retryAt` when it is known |
| `GITHUB_UNAVAILABLE` | 502    | GitHub failed, timed out or could not be reached          |

The frontend also handles a lost connection and the backend not running.

## Project structure

```
backend/src/main/java/com/githubexplorer
  github/    GitHub API client and its response types
  profile/   Endpoint, caching and language counts
  error/     Error codes and the exception handler
frontend/src
  api/         Request and response types
  hooks/       Profile loading state, username in the URL
  lib/         Filtering, sorting, timeline maths
  components/  UI
```

## Tests

```bash
cd backend && ./mvnw verify
cd frontend && pnpm test && pnpm lint
```
