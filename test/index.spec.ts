/// <reference path="./express4.d.ts" />
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  Response,
} from "express";
import express5 from "express";
import express4 from "express4";
import { KitHttpError } from "http-error-kit";
import { KitExpressMiddleware } from "@wthek/express-middleware";
import * as z4 from "zod";
import * as zMini from "zod/mini";
import * as z3 from "zod3";
import { KitZodExpressInterceptor } from "../src";
import type { IKitZodTransformerOptions } from "../src";

type Parse = (body: unknown) => unknown;

// A schema per Zod build; each parse throws that build's error.
const parsers: Record<string, Parse> = {
  "zod 4": (body) => z4.object({ email: z4.string() }).parse(body),
  "zod/mini": (body) => zMini.object({ email: zMini.string() }).parse(body),
  "zod 3": (body) => z3.object({ email: z3.string() }).parse(body),
};

const expresses = { "Express 5": express5, "Express 4": express4 } as const;

interface IReply {
  status: number;
  body: { statusCode: number; message: string; details?: unknown };
}

async function post(
  createApp: typeof express5,
  parse: Parse,
  {
    options,
    finalHandler,
    thrown,
  }: {
    options?: IKitZodTransformerOptions;
    finalHandler?: ErrorRequestHandler;
    thrown?: unknown;
  } = {},
): Promise<IReply> {
  const app = createApp();
  app.use(createApp.json());
  app.post("/users", (req: Request, res: Response) => {
    if (thrown !== undefined) throw thrown;
    res.json(parse(req.body));
  });
  app.use(KitZodExpressInterceptor(options));
  app.use(finalHandler ?? KitExpressMiddleware());

  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  try {
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}/users`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: 1 }),
    });
    return { status: res.status, body: (await res.json()) as IReply["body"] };
  } finally {
    // fetch keeps the connection alive; Node 18's close() waits for it.
    server.closeIdleConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
}

describe("KitZodExpressInterceptor", () => {
  describe.each(Object.entries(expresses))("on %s", (_name, createApp) => {
    it.each(Object.entries(parsers))(
      "answers 400 with the issues for a %s error",
      async (_zod, parse) => {
        const { status, body } = await post(createApp, parse);
        expect(status).toBe(400);
        expect(body.message).toBe("Zod Validation Failed");
        expect(body.details).toMatchObject({
          issues: [expect.objectContaining({ path: ["email"] })],
        });
      },
    );

    it("never echoes the request, even with Zod 4's reportInput", async () => {
      const { status, body } = await post(createApp, (input) =>
        z4.object({ email: z4.string() }).parse(input, { reportInput: true }),
      );
      expect(status).toBe(400);
      expect(body.details).toEqual({
        issues: [
          {
            code: "invalid_type",
            path: ["email"],
            expected: "string",
            message: "Invalid input: expected string, received number",
          },
        ],
      });
    });

    it("answers a BigInt limit as JSON, not the framework's page", async () => {
      const { status, body } = await post(createApp, (input) =>
        z4.object({ email: z4.coerce.bigint().min(BigInt(5)) }).parse(input),
      );
      expect(status).toBe(400);
      expect(body.details).toMatchObject({
        issues: [{ code: "too_small", minimum: "5", path: ["email"] }],
      });
    });

    it("uses the message and status from the options", async () => {
      const { status, body } = await post(createApp, parsers["zod 4"], {
        options: { message: "Invalid user", statusCode: 422 },
      });
      expect(status).toBe(422);
      expect(body.message).toBe("Invalid user");
    });

    it("passes any other error on unchanged", async () => {
      const original = new Error("db down");
      let received: unknown;
      const finalHandler: ErrorRequestHandler = (
        error: unknown,
        _req: Request,
        res: Response,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _next: NextFunction,
      ) => {
        received = error;
        res.status(500).json({ statusCode: 500, message: "caught" });
      };
      const { status } = await post(createApp, parsers["zod 4"], {
        finalHandler,
        thrown: original,
      });
      expect(status).toBe(500);
      expect(received).toBe(original);
    });

    it("passes a KitHttpError on unchanged", async () => {
      const { status, body } = await post(createApp, parsers["zod 4"], {
        thrown: new KitHttpError(409, "Email taken"),
      });
      expect(status).toBe(409);
      expect(body.message).toBe("Email taken");
    });
  });
});
