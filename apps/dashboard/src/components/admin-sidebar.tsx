import { AdminPasswordDialog } from "@/components/admin-password-dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/hooks/use-sidebar";
import { logout } from "@/lib/api";
import {
  ClipboardList,
  House,
  KeyRound,
  LogOut,
  Package,
  PackageCheck,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";

const links = [
  { label: "خانه", to: "/admin", icon: House },
  { label: "محصولات", to: "/admin/products", icon: Package },
  {
    label: "محصولات عمده",
    to: "/admin/wholesale-products",
    icon: PackageCheck,
  },
  { label: "سفارش‌ها", to: "/admin/orders", icon: ClipboardList },
];

export function AdminSidebar() {
  const { isMobile, setOpenMobile } = useSidebar();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      const response = await logout();
      if (response.ok || response.status === 401) {
        navigate("/admin/login", { replace: true });
      } else {
        toast.error("خروج ناموفق بود. لطفاً دوباره تلاش کنید.");
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <Sidebar side="right" dir="rtl" collapsible="icon">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="gap-2">
                {links.map(({ label, to, icon: Icon }) => {
                  const active =
                    pathname === to ||
                    (to !== "/admin" && pathname.startsWith(`${to}/`));
                  return (
                    <SidebarMenuItem key={to}>
                      <SidebarMenuButton
                        render={
                          <Link
                            to={to}
                            aria-current={active ? "page" : undefined}
                          />
                        }
                        isActive={active}
                        tooltip={{ children: label, side: "left" }}
                        onClick={() => isMobile && setOpenMobile(false)}
                      >
                        <Icon aria-hidden="true" />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                tooltip={{ children: "تغییر رمز عبور", side: "left" }}
                onClick={() => setIsPasswordDialogOpen(true)}
              >
                <KeyRound aria-hidden="true" />
                <span>تغییر رمز عبور</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                tooltip={{ children: "خروج", side: "left" }}
                onClick={handleLogout}
                disabled={isLoggingOut}
                aria-busy={isLoggingOut}
              >
                <LogOut aria-hidden="true" />
                <span>خروج</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <AdminPasswordDialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      />
    </>
  );
}
