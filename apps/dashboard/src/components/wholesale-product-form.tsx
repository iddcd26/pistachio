import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { apiUrl, createWholesaleProduct } from "@/lib/api";
import type { WholesaleProduct } from "@/lib/types";
import { useId, useRef, useState, type SubmitEvent } from "react";
import { useRevalidator } from "react-router";
import { toast } from "sonner";

type WholesaleProductFormProps = {
  product?: WholesaleProduct;
};

export function WholesaleProductForm({ product }: WholesaleProductFormProps) {
  const id = useId();
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [amount, setAmount] = useState(product ? String(product.amount) : "");
  const [image, setImage] = useState<File | null>(null);
  const [isPending, setIsPending] = useState(false);
  const isSubmitting = useRef(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const revalidator = useRevalidator();
  const isPriceValid = price !== "" && Number.isSafeInteger(Number(price));

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (product || isSubmitting.current || !isPriceValid) return;

    if (!title.trim() || !description.trim()) {
      toast.error("عنوان و توضیحات محصول را وارد کنید.");
      return;
    }
    if (!/^\d+$/.test(amount) || !Number.isSafeInteger(Number(amount))) {
      toast.error("مقدار محصول باید عدد صحیح نامنفی باشد.");
      return;
    }
    if (
      image &&
      (image.size === 0 ||
        image.size > 5 * 1024 * 1024 ||
        !["image/png", "image/jpeg", "image/webp"].includes(image.type))
    ) {
      toast.error(
        "تصویر باید با فرمت PNG، JPEG یا WebP و حداکثر ۵ مگابایت باشد.",
      );
      return;
    }

    const body = new FormData();
    body.append("title", title.trim());
    body.append("description", description.trim());
    body.append("price", price);
    body.append("amount", amount);
    if (image) body.append("image", image);

    isSubmitting.current = true;
    setIsPending(true);
    try {
      const response = await createWholesaleProduct(body);
      if (!response.ok) {
        toast.error(
          response.status === 401
            ? "نشست شما منقضی شده است. لطفاً دوباره وارد شوید."
            : response.status === 403
              ? "شما دسترسی ایجاد محصول را ندارید."
              : "ایجاد محصول ناموفق بود. لطفاً دوباره تلاش کنید.",
        );
        return;
      }

      setTitle("");
      setDescription("");
      setPrice("");
      setAmount("");
      setImage(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      toast.success("محصول عمده ایجاد شد.");
      await revalidator.revalidate();
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      isSubmitting.current = false;
      setIsPending(false);
    }
  }

  return (
    <form
      dir="rtl"
      encType="multipart/form-data"
      className="grid gap-5"
      onSubmit={handleSubmit}
      aria-busy={isPending}
    >
      <div className="grid gap-2">
        <Label htmlFor={`${id}-title`}>عنوان محصول</Label>
        <Input
          id={`${id}-title`}
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="عنوان محصول را وارد کنید"
          disabled={isPending}
          required
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${id}-description`}>توضیحات</Label>
        <Textarea
          id={`${id}-description`}
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="توضیحات محصول را وارد کنید"
          rows={4}
          disabled={isPending}
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={`${id}-price`}>قیمت هر کیلوگرم</Label>
          <Input
            id={`${id}-price`}
            name="price"
            type="text"
            inputMode="numeric"
            dir="ltr"
            className="text-right"
            value={price ? BigInt(price).toLocaleString("en-US") : ""}
            onChange={(event) =>
              setPrice(event.target.value.replace(/[^0-9]/g, ""))
            }
            aria-invalid={price !== "" && !isPriceValid}
            aria-describedby={
              price !== "" && !isPriceValid ? `${id}-price-error` : undefined
            }
            disabled={isPending}
            required
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-amount`}>مقدار (کیلوگرم)</Label>
          <Input
            id={`${id}-amount`}
            name="amount"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            disabled={isPending}
            required
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor={`${id}-image`}>تصویر محصول</Label>
        {product?.image && (
          <img
            src={`${apiUrl}${product.image}`}
            alt={`تصویر فعلی ${product.title}`}
            className="aspect-video w-full max-w-xs rounded-md bg-muted object-cover"
          />
        )}
        <Input
          ref={imageInputRef}
          id={`${id}-image`}
          name="image"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => setImage(event.target.files?.[0] ?? null)}
          aria-describedby={`${id}-image-hint`}
          disabled={isPending}
        />
        <p id={`${id}-image-hint`} className="text-sm text-muted-foreground">
          تصویر اختیاری است. فرمت‌های PNG، JPEG یا WebP، حداکثر ۵ مگابایت.
        </p>
      </div>

      <Button
        type="submit"
        className="w-full sm:w-auto sm:justify-self-start"
        disabled={isPending || !!product || (price !== "" && !isPriceValid)}
      >
        {product ? "ذخیره تغییرات" : "ایجاد محصول"}
        {isPending && <Spinner data-icon="inline-end" aria-hidden="true" />}
      </Button>
    </form>
  );
}
