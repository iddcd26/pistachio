import { serve } from "@hono/node-server";
import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.text("Hello Node.js!"));

serve(app, (info) => {
  console.log(`Server listening on http://localhost:${info.port}`);
});
