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
import { Spinner } from "@/components/ui/spinner";
import { login } from "@/lib/api";
import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import * as z from "zod";

const loginSchema = z.object({
  phone: z.string().regex(/^09[0-9]{9}$/, "شماره موبایل معتبر وارد کنید."),
  password: z.string().min(1, "رمز عبور را وارد کنید."),
});

function AdminLogin() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const result = loginSchema.safeParse({ phone, password });

    if (!result.success) {
      toast.error(result.error.issues[0].message, { id: "login-validation" });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await login(result.data.phone, result.data.password);

      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "شماره موبایل یا رمز عبور نادرست است."
            : "ورود ناموفق بود. لطفاً دوباره تلاش کنید.",
          { id: "login-error" },
        );
        return;
      }

      if (response.user.role !== "admin") {
        toast.error("این حساب دسترسی مدیریت ندارد.", { id: "login-error" });
        return;
      }

      navigate("/admin");
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", {
        id: "login-error",
      });
    } finally {
      setIsSubmitting(false);
    }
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
            <Button
              type="submit"
              className="h-10 w-full"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              ورود
              {isSubmitting && (
                <Spinner data-icon="inline-end" aria-hidden="true" />
              )}
            </Button>
          </CardContent>
        </form>
      </Card>
    </main>
  );
}

export default AdminLogin;
