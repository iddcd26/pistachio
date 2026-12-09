import { serve } from "@hono/node-server";
import app from "./app.js";

serve(app, (info) => {
  console.log(`Server listening on http://localhost:${info.port}`);
});
