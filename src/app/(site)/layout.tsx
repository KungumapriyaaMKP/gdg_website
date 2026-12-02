import { BannerBackground } from "@/components/layout/BannerBackground";
import { Footer } from "@/components/layout/Footer";
import { Navbar, type NavbarAuthUser } from "@/components/layout/Navbar";
import { getAuthContext } from "@/lib/auth/session";

/** Public site chrome: navigation, banner background, main landmark, footer. */
export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const auth = await getAuthContext();
  const initialAuth: NavbarAuthUser | null =
    auth.user && auth.profile
      ? {
          id: auth.user.id,
          email: auth.profile.email ?? auth.user.email ?? "",
          fullName:
            auth.profile.full_name ??
            auth.user.email?.split("@")[0] ??
            "Member",
          avatarUrl: auth.profile.avatar_url ?? null,
          role: auth.profile.role,
        }
      : null;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-full bg-google-blue px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <BannerBackground />
      <Navbar initialAuth={initialAuth} />
      <main id="main-content" className="flex min-h-dvh flex-col pt-20 sm:pt-24">
        {children}
      </main>
      <Footer />
    </>
  );
}
