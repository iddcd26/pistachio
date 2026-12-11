import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { updatePassword } from "@/lib/api";
import { useId, useRef, useState, type SubmitEvent } from "react";
import { toast } from "sonner";

type AdminPasswordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function AdminPasswordDialog({
  open,
  onOpenChange,
}: AdminPasswordDialogProps) {
  const id = useId();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const isSubmitting = useRef(false);

  function clearPasswords() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting.current) return;
    if (!nextOpen) clearPasswords();
    onOpenChange(nextOpen);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting.current) return;
    if (newPassword !== confirmPassword) {
      toast.error("تکرار رمز عبور جدید مطابقت ندارد.");
      return;
    }

    isSubmitting.current = true;
    setIsPending(true);
    try {
      const response = await updatePassword(currentPassword, newPassword);
      if (!response.ok) {
        toast.error(
          response.status === 401
            ? response.error === "Invalid current password"
              ? "رمز عبور فعلی نادرست است."
              : "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
            : response.status === 403
              ? "شما دسترسی تغییر رمز عبور را ندارید."
              : response.status === 409
                ? "رمز عبور تغییر کرده است. لطفاً دوباره تلاش کنید."
                : "تغییر رمز عبور ناموفق بود. لطفاً دوباره تلاش کنید.",
        );
        return;
      }

      clearPasswords();
      onOpenChange(false);
      toast.success("رمز عبور با موفقیت تغییر کرد.");
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      isSubmitting.current = false;
      setIsPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent dir="rtl" showCloseButton={!isPending}>
        <DialogHeader className="pe-8">
          <DialogTitle>تغییر رمز عبور</DialogTitle>
          <DialogDescription>
            رمز عبور فعلی و رمز جدید را وارد کنید. رمز جدید باید بین ۸ تا ۱۲۸
            نویسه باشد.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={handleSubmit}
          aria-busy={isPending}
        >
          <div className="grid gap-2">
            <Label htmlFor={`${id}-current`}>رمز عبور فعلی</Label>
            <Input
              id={`${id}-current`}
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              disabled={isPending}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-new`}>رمز عبور جدید</Label>
            <Input
              id={`${id}-new`}
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={8}
              maxLength={128}
              disabled={isPending}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${id}-confirm`}>تکرار رمز عبور جدید</Label>
            <Input
              id={`${id}-confirm`}
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isPending}
              required
            />
          </div>
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline" disabled={isPending} />
              }
            >
              انصراف
            </DialogClose>
            <Button type="submit" disabled={isPending} aria-busy={isPending}>
              ذخیره تغییرات
              {isPending && (
                <Spinner data-icon="inline-end" aria-hidden="true" />
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
