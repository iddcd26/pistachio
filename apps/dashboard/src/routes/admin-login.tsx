import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, type SubmitEvent } from "react";
import { toast } from "sonner";
import * as z from "zod";

const loginSchema = z.object({
  phone: z.string().regex(/^09[0-9]{9}$/, "شماره موبایل معتبر وارد کنید."),
  password: z.string().min(1, "رمز عبور را وارد کنید."),
});

function AdminLogin() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = loginSchema.safeParse({ phone, password });

    if (!result.success) {
      toast.error(result.error.issues[0].message, { id: "login-validation" });
      return;
    }

    console.log("Admin login submitted", { phone: result.data.phone });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-sm [--card-spacing:--spacing(6)]">
        <CardHeader className="gap-2">
          <CardTitle className="text-xl">ورود به پنل مدیریت</CardTitle>
          <CardDescription>
            برای ورود، شماره موبایل و رمز عبور خود را وارد کنید.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="phone">شماره موبایل</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value.replace(/[^0-9]/g, ""))
                }
                dir="ltr"
                className="h-10 text-right"
                placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-10"
              />
            </div>
            <Button type="submit" className="h-10 w-full">
              ورود
            </Button>
          </CardContent>
        </form>
      </Card>
    </main>
  );
}

export default AdminLogin;
