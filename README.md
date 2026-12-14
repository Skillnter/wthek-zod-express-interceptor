# Official @wthek Extension – Zod Express Interceptor for `http-error-kit`

**Seamlessly intercept and transform Zod validation errors in Express using `http-error-kit` — no clutter, just clean error handling**

_Built for Express projects using [`http-error-kit`][http-error-kit], this interceptor captures Zod validation errors and converts them into structured HttpError.BadRequest responses._

> 💡 What the HEK?! Still manually catching Zod errors in every route? Let `@wthek/zod-express-interceptor` intercept them globally and standardize your error flow.

![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/skillnter/wthek-zod-express-interceptor/main.yml)
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fzod-express-interceptor?color=brightgreen)](https://www.npmjs.com/package/@wthek/zod-express-interceptor)
[![GitHub license](https://img.shields.io/github/license/skillnter/wthek-zod-express-interceptor?color=brightgreen)](LICENSE)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-zod-express-interceptor)](https://github.com/Skillnter/wthek-zod-express-interceptor/issues)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/81ed9450fcc0416aa32973457a220193)](https://app.codacy.com/gh/Skillnter/wthek-zod-express-interceptor/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/81ed9450fcc0416aa32973457a220193)](https://app.codacy.com/gh/Skillnter/wthek-zod-express-interceptor/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
![npms.io (final)](https://img.shields.io/npms-io/maintenance-score/%40wthek/zod-express-interceptor?color=brightgreen)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fzod-express-interceptor)
[![Bundle Size](https://img.shields.io/bundlejs/size/%40wthek%2Fzod-express-interceptor)](https://bundlejs.com/?q=%40wthek%2Fzod-express-interceptor)
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fzod-express-interceptor)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/zod-express-interceptor/)](https://socket.dev/npm/package/@wthek/zod-express-interceptor/overview/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-zod-express-interceptor/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)

## Features

- **Express-native** – Built specifically for Express request/response lifecycle
- **Automatic Zod error handling** – Turns Zod validation errors into `http-error-kit` errors (`400` by default)
- **Every Zod build** – Zod 3, Zod 4 and Zod Mini, from ES modules and CommonJS, on Express 4 and 5
- **Configurable Options** – Customize the error message and HTTP status code (e.g. 422 Unprocessable Entity)
- **Built on WTHek stack** – Fully compatible with `@wthek/express-middleware`
- **Safe Zod issues** – Sends Zod's validation issues in `details.issues`, without the request's values
- **Plug-and-play logic** – Minimal setup, no need to wrap schema validation manually
- **Composable** – Can be used alongside `@wthek/*-middleware` extension

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/zod-express-interceptor @wthek/express-middleware http-error-kit
```

> **Peer dependencies:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration. Express 4 or 5 and Zod 3.22+ or 4 are peers too. The interceptor only converts errors; an error handler such as `@wthek/express-middleware` sends the response.

## Usage

**Add Middleware Just Before defining Routes**

Use `KitZodExpressInterceptor` **after your route definitions**, but **before** the final error-handling middleware like [`@wthek/express-middleware`][@wthek/express-middleware].

This ensures Zod validation errors are transformed into `http-error-kit` errors early, allowing WTHek or any other middlewares to handle them cleanly.

> _If the interceptor is placed before your routes, it won't catch the Zod errors since those are thrown inside route execution — **after middleware execution phase**._

```typescript
import express from "express";
import { z } from "zod";
import { KitZodExpressInterceptor } from "@wthek/zod-express-interceptor";
import { KitExpressMiddleware } from "@wthek/express-middleware";

const app = express();

app.use(express.json());

app.post("/user", (req, res) => {
  const schema = z.object({
    name: z.string(),
    age: z.number().min(18),
  });

  const parsed = schema.parse(req.body); // Will throw if invalid
  res.send({ status: "ok", parsed });
});

// ✅ Place interceptor AFTER your routes
app.use(KitZodExpressInterceptor());

// ✅ Global error handler (after routes)
app.use(KitExpressMiddleware());

app.listen(3000);
```

### With Options

```typescript
import { KitZodExpressInterceptor } from "@wthek/zod-express-interceptor";

// Use 422 Unprocessable Entity with a custom message
app.use(
  KitZodExpressInterceptor({
    message: "Invalid payload provided",
    statusCode: 422,
  }),
);

app.use(KitExpressMiddleware());
```

## Options

| Option       | Type     | Default                   | Description                                                |
| ------------ | -------- | ------------------------- | ---------------------------------------------------------- |
| `message`    | `string` | `"Zod Validation Failed"` | Custom error message for the transformed error.            |
| `statusCode` | `number` | `400`                     | Custom HTTP status code to assign to the validation error. |

### Optional: Custom Formatting with `KitHttpErrorConfig`

To define how your error responses look in production:

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    code: statusCode,
    msg: message,
    extra: details,
    traceId: args[0] || "0fcb44cb-4f09-4900-8c4f-73ddd37ffe0b",
  }),
);
```

A body that fails `z.object({ age: z.number().min(18) })` with `{ "age": 16 }` then gets (Zod 4; Zod 3 words its issues differently):

```json
{
  "code": 400,
  "msg": "Zod Validation Failed",
  "extra": {
    "issues": [
      {
        "origin": "number",
        "code": "too_small",
        "minimum": 18,
        "inclusive": true,
        "path": ["age"],
        "message": "Too small: expected number to be >=18"
      }
    ]
  },
  "traceId": "0fcb44cb-4f09-4900-8c4f-73ddd37ffe0b"
}
```

## Migrating from 1.x

- **More Zod builds are recognised** (through `@wthek/zod-transformer` 2.0). 1.x missed errors from Zod 3, `zod/v3`, `zod/mini` or another copy of Zod, which then reached your error handler as unknown errors, usually a `500`.
- **Issues no longer echo the request (security).** Through `@wthek/zod-transformer` 2.0, `details.issues` leaves out what Zod copies from the request: `input` (Zod 4's `reportInput`), `received`, unrecognized `keys` and nested union issues. 1.x sent them, so with `reportInput` a rejected password went back to the client.
- **BigInt limits are sent as strings.** In 1.x a failing `z.bigint().min(5n)` got Express's HTML error page, because the BigInt could not be sent as JSON.
- **Requires `http-error-kit` 2.x**, as a peer dependency.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Zod Express Error Handling Rule

- When building Express apps with Zod validation, register `@wthek/zod-express-interceptor` immediately after routes.
- Follow the sequence: Routes -> `app.use(KitZodExpressInterceptor())` -> `app.use(KitExpressMiddleware())`.
- In route handlers, forward validation errors via `next(err)` to allow automatic conversion into `http-error-kit` errors.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the official list of extensions**: [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/zod-express-interceptor` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/zod-express-interceptor). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/zod-express-interceptor` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
[@wthek/express-middleware]: https://www.npmjs.com/package/@wthek/express-middleware
