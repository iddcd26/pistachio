import { PistachioIcon } from "@/components/pistachio-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { requestOtp, verifyOtp } from "@/lib/api";
import {
  ArrowLeft,
  ArrowUpLeft,
  BadgeCheck,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import * as z from "zod";

const phoneSchema = z.string().regex(/^09[0-9]{9}$/);
const otpSchema = z.string().regex(/^[0-9]{6}$/);

function PistachioIllustration() {
  return (
    <div
      className="relative flex aspect-square w-full max-w-107.5 items-center justify-center"
      aria-hidden="true"
    >
      <div className="absolute inset-[12%] rounded-full border border-primary/15" />
      <div className="absolute inset-[20%] rounded-full border border-primary/10" />
      <Sparkles className="absolute top-[22%] right-[17%] size-5 text-primary/60" />
      <Sparkles className="absolute bottom-[25%] left-[15%] size-4 text-primary/40" />
      <PistachioIcon className="size-[43%] -rotate-12 text-primary drop-shadow-2xl" />
    </div>
  );
}

function CustomerLogin() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isPhoneInvalid, setIsPhoneInvalid] = useState(false);
  const [isOtpInvalid, setIsOtpInvalid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showOtp) otpRef.current?.focus();
  }, [showOtp]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (!phoneSchema.safeParse(phone).success) {
      setIsPhoneInvalid(true);
      toast.error("شماره موبایل معتبر وارد کنید.", { id: "otp-request-error" });
      return;
    }

    setIsPhoneInvalid(false);
    setIsSubmitting(true);
    try {
      const response = await requestOtp(phone);
      if (!response.ok) {
        toast.error(
          response.status === 429
            ? "لطفاً پیش از درخواست دوباره کمی صبر کنید."
            : "ارسال کد ناموفق بود. لطفاً دوباره تلاش کنید.",
          { id: "otp-request-error" },
        );
        return;
      }
      setShowOtp(true);
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", {
        id: "otp-request-error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtp(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (!otpSchema.safeParse(otp).success) {
      setIsOtpInvalid(true);
      toast.error("کد تایید شش رقمی را وارد کنید.", { id: "otp-verify-error" });
      return;
    }

    setIsOtpInvalid(false);
    setIsSubmitting(true);
    try {
      const response = await verifyOtp(phone, otp);
      if (!response.ok) {
        if (response.status === 400) setIsOtpInvalid(true);
        toast.error(
          response.status === 400
            ? "کد تایید نامعتبر یا منقضی شده است."
            : "تایید کد ناموفق بود. لطفاً دوباره تلاش کنید.",
          { id: "otp-verify-error" },
        );
        return;
      }
      navigate("/", { replace: true });
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", {
        id: "otp-verify-error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-background p-3 text-foreground sm:p-6 lg:flex lg:items-center lg:justify-center lg:p-10">
      <div className="mx-auto grid min-h-[min(760px,calc(100vh-5rem))] w-full max-w-360 overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl lg:grid-cols-2 lg:rounded-[36px]">
        <section className="flex min-h-160 flex-col px-6 py-7 sm:px-12 sm:py-10 lg:px-[clamp(3rem,6vw,6.5rem)] lg:py-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                <PistachioIcon className="size-5" />
              </span>
              <div>
                <div className="text-base font-extrabold tracking-tight text-card-foreground">
                  پسته عادل
                </div>
                <div
                  dir="ltr"
                  className="mt-0.5 text-[9px] font-bold tracking-[0.22em] text-muted-foreground"
                >
                  ADEL PISTACHIO
                </div>
              </div>
            </div>
            <span className="rounded-full border border-border px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
              خوش اومدی!
            </span>
          </div>

          <div className="mx-auto flex w-full max-w-97.5 flex-1 flex-col justify-center py-16 lg:py-12">
            <div className="mb-7 flex size-14 items-center justify-center rounded-[19px] bg-secondary text-secondary-foreground">
              <Sparkles className="size-6" strokeWidth={1.5} />
            </div>
            <p className="mb-3 text-sm font-medium text-primary">
              یه شروع خوشمزه در انتظارته
            </p>
            <h1 className="text-[32px] leading-normal font-extrabold tracking-tight text-card-foreground sm:text-[38px]">
              به پسته عادل خوش اومدی<span className="text-primary">.</span>
            </h1>
            <p className="mt-4 text-sm leading-8 text-muted-foreground">
              {showOtp
                ? "کد تایید رو برای شماره موبایلت وارد کن."
                : "برای ورود یا ساخت حساب کاربری، شماره موبایلت رو وارد کن. به همین سادگی!"}
            </p>

            <div className="mt-10 grid">
              <form
                className={`col-start-1 row-start-1 transition-opacity duration-500 motion-reduce:transition-none ${showOtp ? "pointer-events-none opacity-0" : "opacity-100"}`}
                onSubmit={handleSubmit}
                inert={showOtp}
                aria-hidden={showOtp}
                noValidate
              >
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="customer-phone"
                    className="text-[13px] font-bold text-card-foreground"
                  >
                    شماره موبایل
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    بدون نیاز به رمز عبور
                  </span>
                </div>
                <div className="relative mt-3">
                  <Smartphone
                    className="pointer-events-none absolute top-1/2 right-4 size-4.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="customer-phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value.replace(/[^0-9]/g, ""));
                      setIsPhoneInvalid(false);
                    }}
                    disabled={isSubmitting}
                    aria-invalid={isPhoneInvalid}
                    required
                    dir="ltr"
                    placeholder="0912 345 6789"
                    className="h-15 rounded-2xl border-input bg-muted/50 pr-12 pl-4 text-left font-[Arial,sans-serif] text-base tracking-[0.08em] text-foreground placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-ring/30 dark:bg-muted/50"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="mt-5 h-15 w-full rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  ادامه و دریافت کد تایید
                  {isSubmitting ? (
                    <Spinner className="mr-2" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                  )}
                </Button>
              </form>
              <form
                className={`col-start-1 row-start-1 transition-opacity duration-500 motion-reduce:transition-none ${showOtp ? "opacity-100 motion-safe:delay-500" : "pointer-events-none opacity-0"}`}
                onSubmit={handleVerifyOtp}
                inert={!showOtp}
                aria-hidden={!showOtp}
                noValidate
              >
                <Label
                  htmlFor="customer-otp"
                  className="text-[13px] font-bold text-card-foreground"
                >
                  کد تایید
                </Label>
                <Input
                  ref={otpRef}
                  id="customer-otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(event) => {
                    setOtp(
                      event.target.value.replace(/[^0-9]/g, "").slice(0, 6),
                    );
                    setIsOtpInvalid(false);
                  }}
                  disabled={isSubmitting}
                  aria-invalid={isOtpInvalid}
                  required
                  dir="ltr"
                  placeholder="000000"
                  className="mt-3 h-15 rounded-2xl border-input bg-muted/50 px-4 text-left font-[Arial,sans-serif] text-base tracking-[0.08em] text-foreground placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-ring/30 dark:bg-muted/50"
                />
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="mt-5 h-15 w-full rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary/90"
                >
                  تایید و ورود
                  {isSubmitting ? (
                    <Spinner className="mr-2" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
                  )}
                </Button>
              </form>
            </div>
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <LockKeyhole className="size-3.5" aria-hidden="true" />
              اطلاعات شما پیش ما امن و محفوظ است
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-6 text-[11px] text-muted-foreground">
            <span>با عشق، از باغ تا خونه‌ی شما</span>
            <span>پسته عادل ©</span>
          </div>
        </section>

        <aside className="relative hidden overflow-hidden bg-secondary/50 text-foreground lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute top-1/4 left-1/4 size-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute -top-40 -left-36 size-105 rounded-full border border-primary/10" />
          <div className="pointer-events-none absolute -right-44 -bottom-40 size-115 rounded-full border border-primary/10" />
          <div className="relative flex items-start justify-between px-12 pt-12">
            <span className="flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-4 py-2 text-xs text-secondary-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              طعم خوبِ اصالت
            </span>
            <ArrowUpLeft
              className="size-5 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center px-12 text-center">
            <div
              className="absolute top-[5%] text-[clamp(5rem,10vw,9rem)] leading-none font-black tracking-[-0.06em] text-primary/5"
              dir="ltr"
            >
              PISTACHIO
            </div>
            <PistachioIllustration />
            <div className="-mt-4 max-w-md">
              <p className="mb-3 text-xs font-medium tracking-wide text-primary">
                از دل طبیعت، برای لحظه‌های خوب
              </p>
              <h2 className="text-3xl leading-[1.8] font-bold">
                یه دنیا تازگی،
                <br />
                توی هر دونه پسته
              </h2>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-8 text-muted-foreground">
                کنار هم، طعم واقعی و خاطره‌انگیز پسته ایرانی رو تجربه می‌کنیم.
              </p>
            </div>
          </div>

          <div className="relative mx-12 mb-10 flex items-center justify-between border-t border-primary/10 pt-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <BadgeCheck className="size-4 text-primary" /> کیفیتی که می‌شه بهش
              اعتماد کرد
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" /> خرید با خیال راحت
            </span>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default CustomerLogin;
