# Picasso Proxy — AI Image Processing API

A NestJS-based proxy API that bridges a [Bubble.io](https://bubble.io) no-code platform with third-party AI image processing services (PicsArt and PicWish). It enforces credit-based access control so only users with sufficient credits can consume image processing operations.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Request Lifecycle](#request-lifecycle)
- [Modules & Components](#modules--components)
  - [AppModule](#appmodule)
  - [AppController](#appcontroller)
  - [CostController](#costcontroller)
  - [ProxyService](#proxyservice)
  - [BubbleMiddleware](#bubblemiddleware)
  - [BubbleInterceptor](#bubbleinterceptor)
- [API Endpoints](#api-endpoints)
- [Credit System](#credit-system)
- [Configuration](#configuration)
- [Environment Variables](#environment-variables)
- [Running the App](#running-the-app)
- [Docker](#docker)

---

## Architecture Overview

```
                          ┌─────────────────────────────────────────┐
                          │              NestJS Application          │
                          │                                          │
  Bubble.io Client        │  ┌──────────────────────────────────┐   │
  (headers: email, uid)   │  │         BubbleMiddleware          │   │
         │                │  │  - Reads picasso_email / uid      │   │
         │  POST /api/*   │  │  - Calls Bubble to check credits  │   │
         └───────────────►│  │  - Blocks if credits insufficient │   │
                          │  └────────────────┬─────────────────┘   │
                          │                   │ pass                 │
                          │  ┌────────────────▼─────────────────┐   │
                          │  │         AppController             │   │
                          │  │  @UseInterceptors(BubbleIntercept)│   │
                          │  │  - Receives multipart file upload │   │
                          │  │  - Delegates to ProxyService      │   │
                          │  └────────────────┬─────────────────┘   │
                          │                   │                      │
                          │  ┌────────────────▼─────────────────┐   │
                          │  │           ProxyService            │   │
                          │  │  - Saves image to disk (uploads/) │   │
                          │  │  - Calls external API             │   │
                          │  │  - Deletes temp file (finalize)   │   │
                          │  └────────────────┬─────────────────┘   │
                          │                   │                      │
                          │  ┌────────────────▼─────────────────┐   │
                          │  │        BubbleInterceptor          │   │
                          │  │  - On success: deduct credits     │   │
                          │  │  - On error: map to friendly msg  │   │
                          │  └──────────────────────────────────┘   │
                          └──────────┬──────────────────────────────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              │                      │                       │
     ┌────────▼────────┐   ┌─────────▼───────┐   ┌─────────▼───────┐
     │   PicsArt API   │   │   PicWish API   │   │   Bubble.io API │
     │  (upscale/bg)   │   │ (compress/color)│   │ (credit mgmt)   │
     └─────────────────┘   └─────────────────┘   └─────────────────┘
```

---

## Project Structure

```
nest-app/
├── src/
│   ├── main.ts                  # Bootstrap — starts server on PORT (default 3000)
│   ├── app.module.ts            # Root module: wires controllers, services, middleware
│   ├── app.controller.ts        # Image processing endpoints (/api/*)
│   ├── cost.controller.ts       # Credit balance endpoint (/bubble/*)
│   ├── proxy.service.ts         # All outbound HTTP calls to PicsArt & PicWish
│   └── config/
│       └── configuration.ts     # Typed config loaded from environment variables
├── dto/
│   ├── requests/
│   │   └── RemoveBackgroundRequest.ts
│   └── response/
│       └── UltraResponse.ts
├── utils/
│   └── utils.ts                 # extractEndpoint() helper
├── BubbleMiddleware.ts          # Express middleware — credit pre-check
├── BubbleInterceptor.ts         # NestJS interceptor — credit deduction post-response
├── uploads/                     # Temporary image storage (auto-cleaned after each call)
├── Dockerfile
├── docker-compose.yml
└── .env                         # Environment variable definitions (see below)
```

---

## Request Lifecycle

Every image processing request follows this sequence:

```
1. Request arrives at POST /api/<operation>
       │
2. BubbleMiddleware (Express layer)
   ├── Extract picasso_email + picasso_uid from request headers
   ├── POST to Bubble.io → get current credit balance
   ├── Look up cost for this operation (endpoint-based mapping)
   └── credits < cost? → HTTP 404 "Insufficient credits" (stop here)
       │ credits OK ↓
3. AppController
   ├── FileInterceptor saves the uploaded image to disk
   └── Calls the appropriate ProxyService method
       │
4. ProxyService
   ├── Writes image to uploads/<fieldname>.<ext>
   ├── Builds multipart FormData
   ├── POSTs to external API (PicsArt / PicWish)
   └── finalize() → deletes the local temp file
       │
5. BubbleInterceptor (NestJS layer, wraps step 3–4)
   ├── On success → POST to Bubble.io to deduct credits
   └── On error   → map to a user-friendly error message
       │
6. Response returned to caller
```

---

## Modules & Components

### AppModule

`src/app.module.ts`

The root module. Responsibilities:
- Loads `ConfigModule` with the configuration factory from `src/config/configuration.ts`
- Imports `HttpModule` (Axios wrapper) for outbound HTTP calls
- Registers `AppController` and `CostController`
- Registers `ProxyService` as a provider
- Applies `BubbleMiddleware` to all routes matching `/api/*`

---

### AppController

`src/app.controller.ts`

Route prefix: `/api`
Decorated with `@UseInterceptors(BubbleInterceptor)` — every successful response triggers credit deduction.

| Method | Path | Service method called | Cost |
|--------|------|-----------------------|------|
| POST | `/api/picwish/segmentation` | `picWishAPIProxy()` | 200 credits |
| POST | `/api/picwish/imgcompress` | `picWishAPIImgCompressProxy()` | 200 credits |
| POST | `/api/picwish/colorization` | `picWishAPIColorizeProxy()` | 200 credits |
| POST | `/api/picstart` | `picStartAPIProxy()` | 2400 credits |

All endpoints accept `multipart/form-data` with an image file. Additional body fields (`upscale_factor`, `format`, `mode`) are forwarded to the upstream API where applicable.

---

### CostController

`src/cost.controller.ts`

Route prefix: `/bubble`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/bubble/workflow/credit_cost` | Returns the caller's current credit balance |

Required headers: `picasso_email`, `picasso_uid`

---

### ProxyService

`src/proxy.service.ts`

An `@Injectable()` service injected into both controllers and interceptors.

**Image proxy methods:**

| Method | Upstream API | Operation |
|--------|-------------|-----------|
| `picWishAPIProxy()` | PicsArt `/removebg` | Background removal |
| `picWishAPIColorizeProxy()` | PicWish `/colorization` | Colorize B&W images |
| `picWishAPIImgCompressProxy()` | PicWish `/imgcompress` | Image compression |
| `picStartAPIProxy()` | PicsArt `/upscale/ultra` | AI upscaling |

**Bubble.io integration methods:**

| Method | Bubble Workflow | Description |
|--------|----------------|-------------|
| `bubbleCheckCredit(email, id)` | `check_cost` | Fetches current credit balance |
| `bubbleHandleCredit(email, id, cost)` | `credit_cost` | Deducts credits after a successful operation |

File handling: images are saved temporarily to `uploads/` using the file's `fieldname` + extension, then deleted via the RxJS `finalize()` operator once the API responds.

---

### BubbleMiddleware

`BubbleMiddleware.ts`

An Express-compatible `NestMiddleware` applied to all `/api` routes.

**Flow:**
1. Reads `picasso_email` and `picasso_uid` from request headers.
2. Calls `ProxyService.bubbleCheckCredit()` to fetch the user's balance from Bubble.io.
3. Uses `extractEndpoint()` to resolve the operation name from the URL.
4. Looks up the credit cost for that operation.
5. If `balance < cost` → responds with HTTP 404 and an error message; the request is terminated.
6. If `balance >= cost` → calls `next()` and lets the request through.

**Cost table (middleware):**

| URL segment | Cost |
|-------------|------|
| `segmentation` | 200 |
| `imgcompress` | 200 |
| `colorization` | 200 |
| `picstart` | 2400 |

---

### BubbleInterceptor

`BubbleInterceptor.ts`

A NestJS `NestInterceptor` applied at the controller level via `@UseInterceptors(BubbleInterceptor)`.

**On success:** Calls `ProxyService.bubbleHandleCredit()` to deduct the appropriate number of credits from the user's Bubble.io account.

**On error:** Maps upstream API error messages to user-friendly strings (e.g., `"Payment Required"` → `"Please kindly contact the admin for support"`).

---

## API Endpoints

### POST `/api/picwish/segmentation`

Remove the background from an image.

**Headers:** `picasso_email`, `picasso_uid`
**Body (multipart/form-data):**

| Field | Type | Description |
|-------|------|-------------|
| `image` | file | Image to process |

**Response:** `UltraResponse { status, id, url }`

---

### POST `/api/picwish/imgcompress`

Compress an image.

**Headers:** `picasso_email`, `picasso_uid`
**Body (multipart/form-data):**

| Field | Type | Description |
|-------|------|-------------|
| `image` | file | Image to compress |

**Response:** `UltraResponse { status, id, url }`

---

### POST `/api/picwish/colorization`

Colorize a black-and-white image.

**Headers:** `picasso_email`, `picasso_uid`
**Body (multipart/form-data):**

| Field | Type | Description |
|-------|------|-------------|
| `image` | file | Image to colorize |

**Response:** `UltraResponse { status, id, url }`

---

### POST `/api/picstart`

Upscale an image using PicsArt Ultra.

**Headers:** `picasso_email`, `picasso_uid`
**Body (multipart/form-data):**

| Field | Type | Description |
|-------|------|-------------|
| `image` | file | Image to upscale |
| `upscale_factor` | string | Scale multiplier |
| `format` | string | Output format (`png`, `jpg`, `webp`) |
| `mode` | string | Processing mode |

**Response:** PicsArt API response object

---

### GET `/bubble/workflow/credit_cost`

Check the authenticated user's credit balance.

**Headers:** `picasso_email`, `picasso_uid`
**Response:** `{ credits: number }`

---

## Credit System

Credits are managed entirely in Bubble.io. This service acts as an enforcer:

1. **Pre-check (middleware):** Before any image operation, the user's balance is fetched. If insufficient, the request is blocked immediately — no external API call is made.
2. **Post-deduction (interceptor):** After the external API returns a successful result, the appropriate credits are deducted from the user's Bubble.io account.

This two-phase approach ensures credits are only deducted for successful operations.

---

## Configuration

`src/config/configuration.ts` exports a typed configuration object populated from environment variables:

```typescript
{
  proxy: {
    picstart: PICSART_API_BASE_URL,   // PicsArt upscale endpoint
  },
  urls: {
    removeBg: PICSART_API_REMOVE_BG,  // PicsArt background removal endpoint
    picwish:  PIC_WISH_API,           // PicWish base URL
  },
  apiKey: {
    picwish:  PIC_WISH_API_KEY,
    picsart:  PICSART_API_KEY,
    bubble:   BUBBLE_API_KEY,
  },
  api_cost: { ... },                  // Static cost table per operation type
  uploadDir: UPLOAD_DIR,              // Temporary file directory (default: "uploads")
  environment: BUBBLE_URL,            // Bubble.io workflow base URL
}
```

---

## Environment Variables

Create a `.env` file in the project root:

```env
# PicsArt
PICSART_API_KEY=<your-picsart-api-key>
PICSART_API_BASE_URL=https://api.picsart.io/tools/1.0/upscale/ultra
PICSART_API_REMOVE_BG=https://api.picsart.io/tools/1.0/removebg

# PicWish
PIC_WISH_API_KEY=<your-picwish-api-key>
PIC_WISH_API=https://techhk.aoscdn.com/api/tasks/visual/

# Bubble.io
BUBBLE_API_KEY=<your-bubble-api-key>
BUBBLE_URL=https://<your-bubble-domain>/api/1.1/wf/

# App
UPLOAD_DIR=uploads
PORT=3000
```

---

## Running the App

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run start:dev

# Production build + start
npm run build
npm run start:prod
```

---

## Docker

```bash
# Build and start with Docker Compose
docker-compose up --build

# The API will be available at http://localhost:3000
```

> **Security note:** Do not embed API keys directly in the `Dockerfile`. Use environment variables or a secrets manager and pass them at runtime via `docker-compose.yml` or your container orchestration platform.
