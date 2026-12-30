import { Hono } from "hono";
import { cors } from "hono/cors";

import marketsRoutes from "./routes/markets";
import overviewRoutes from "./routes/overview";
import sparklinesRoutes from "./routes/sparklines";

type Bindings = {
  ENVIRONMENT: string;
  FRONTEND_ORIGINS: string;
};

const app = new Hono<{ Bindings: Bindings }>();

const DEFAULT_FRONTEND_ORIGINS =
  "http://localhost:5173,http://127.0.0.1:5173";

// CORS: فقط فرانت‌اند توسعه و دامنه‌های مجاز
app.use(
  "/api/*",
  cors({
    origin: (origin, context) => {
      const allowed = (
        context.env.FRONTEND_ORIGINS ||
        DEFAULT_FRONTEND_ORIGINS
      )
        .split(",")
        .map((item: string) => item.trim());

      return allowed.includes(origin)
        ? origin
        : allowed[0];
    },
    allowMethods: ["GET", "OPTIONS"],
    allowHeaders: ["Content-Type"],
    maxAge: 86400,
  }),
);

app.get("/", (context) => {
  return context.json({
    service: "VEXORA MARKET API",
    status: "running",
    environment: context.env.ENVIRONMENT,
  });
});

app.get("/api/health", (context) => {
  return context.json({
    success: true,
    service: "vexora-market-api",
    timestamp: new Date().toISOString(),
  });
});

// ترتیب مهم است: مسیرهای ثابت (sparklines) قبل از :symbol
app.route("/api", sparklinesRoutes);
app.route("/api", overviewRoutes);
app.route("/api", marketsRoutes);

app.notFound((context) => {
  return context.json(
    {
      success: false,
      message: "API route not found",
      code: "NOT_FOUND",
    },
    404,
  );
});

app.onError((error, context) => {
  console.error("VEXORA API error:", error.message);

  return context.json(
    {
      success: false,
      message: "دریافت اطلاعات بازار با خطا مواجه شد.",
      code: "MARKET_API_ERROR",
    },
    502,
  );
});

export default app;
