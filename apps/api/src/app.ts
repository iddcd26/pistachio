import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { readFileSync } from "node:fs";
import authRouter from "./routes/auth.js";
import dashboardRouter from "./routes/dashboard.js";
import ordersRouter from "./routes/orders.js";
import productsRouter from "./routes/products.js";
import pushRouter from "./routes/push.js";
import wholesaleProductsRouter from "./routes/wholesale-products.js";

const llmsTxt = readFileSync(new URL("../llms.txt", import.meta.url), "utf8");
const app = new Hono();
const allowedOrigins = [
  "http://localhost:5173",
  "https://dashboard.pistachio.bghub.ir",
];

app.use("/*", cors({ origin: allowedOrigins, credentials: true }));

app.use(
  "/*",
  serveStatic({
    root: ".",
    rewriteRequestPath: (path) => `/storage${path}`,
    onFound: (_path, c) => c.header("X-Content-Type-Options", "nosniff"),
  }),
);
app.get("/", (c) => c.text("Hello Node.js!"));
app.get("/llms.txt", (c) =>
  c.text(llmsTxt, 200, { "Cache-Control": "public, max-age=300" }),
);
app.route("/auth", authRouter);
app.route("/dashboard", dashboardRouter);
app.route("/", ordersRouter);
app.route("/products", productsRouter);
app.route("/push", pushRouter);
app.route("/wholesale-products", wholesaleProductsRouter);

app.notFound((c) => c.json({ error: "Not Found" }, 404));

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    if (err.status >= 500) {
      console.error(err);
    }

    return c.json(
      {
        error:
          err.status >= 500
            ? "Internal Server Error"
            : err.message || "Request failed",
      },
      err.status,
    );
  }

  console.error(err);
  return c.json({ error: "Internal Server Error" }, 500);
});

export default app;
