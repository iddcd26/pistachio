import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const app = new Hono();

app.get("/", (c) => c.text("Hello Node.js!"));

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
