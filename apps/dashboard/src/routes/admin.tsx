import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { getAdminStats } from "@/lib/api";
import { useLoaderData } from "react-router";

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

export default Admin;
