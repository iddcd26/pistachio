import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import authRouter from "./routes/auth.js";
import dashboardRouter from "./routes/dashboard.js";
import productsRouter from "./routes/products.js";
import wholesaleProductsRouter from "./routes/wholesale-products.js";

const app = new Hono();

app.use(
  "/*",
  serveStatic({
    root: ".",
    rewriteRequestPath: (path) => `/storage${path}`,
    onFound: (_path, c) => c.header("X-Content-Type-Options", "nosniff"),
  }),
);
app.get("/", (c) => c.text("Hello Node.js!"));
app.route("/auth", authRouter);
app.route("/dashboard", dashboardRouter);
app.route("/products", productsRouter);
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
