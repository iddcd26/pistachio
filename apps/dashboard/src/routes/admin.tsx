import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { getAdminStats } from "@/lib/api";
import {
  isRouteErrorResponse,
  useLoaderData,
  useRevalidator,
  useRouteError,
} from "react-router";

type AdminStats = Extract<
  Awaited<ReturnType<typeof getAdminStats>>,
  { ok: true }
>["stats"];

function Admin() {
  const stats = useLoaderData<AdminStats>();
  const cards = [{ label: "تعداد مدیران", value: stats.adminCount }];

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 pt-0">
      <h1 className="text-2xl font-semibold">داشبورد مدیریت</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value }) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">
              {value}
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}

export function AdminStatsError() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  const forbidden = isRouteErrorResponse(error) && error.status === 403;
  const isLoading = revalidator.state !== "idle";

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 pt-0">
      <h1 className="text-2xl font-semibold">داشبورد مدیریت</h1>
      <div className="flex flex-col items-start gap-3" role="alert">
        <p>
          {forbidden
            ? "این حساب دسترسی مدیریت ندارد."
            : "دریافت آمار ناموفق بود. لطفاً دوباره تلاش کنید."}
        </p>
        <Button
          variant="outline"
          onClick={() => void revalidator.revalidate()}
          disabled={isLoading}
          aria-busy={isLoading}
        >
          تلاش دوباره
        </Button>
      </div>
    </main>
  );
}

export default Admin;
