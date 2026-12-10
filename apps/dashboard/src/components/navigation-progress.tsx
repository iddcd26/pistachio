import { useNavigation, useRevalidator } from "react-router";

export function NavigationProgress() {
  const navigation = useNavigation();
  const revalidator = useRevalidator();
  const isLoading =
    navigation.state === "loading" || revalidator.state === "loading";

  if (!isLoading) return null;

  return (
    <div
      role="progressbar"
      aria-label="در حال دریافت اطلاعات"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-primary/20"
    >
      <div className="absolute left-0 h-full w-1/4 bg-primary motion-safe:animate-[navigation-progress_1.2s_ease-in-out_infinite] motion-reduce:w-full" />
    </div>
  );
}
