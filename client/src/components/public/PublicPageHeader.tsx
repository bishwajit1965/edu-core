import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import { PUBLIC_API_KEYS } from "../../hooks/publicDataFetcherHooks/queryKeyConstants";
import { getActiveThemes } from "../../features/theme/themeApi";
import { usePublicApiQuery } from "../../hooks/publicDataFetcherHooks/usePublicApiQuery";
import { getPublicInstitutionSettings } from "../../features/settings/settingsApi";
import { LucideLoader } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PublicPageHeaderProps {
  title: string;
  slogan?: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  className?: string;
  icon?: ReactNode;
  counter?: number;
  counterLabel?: string;
  specialLabel?: string;
  specialData?: string;
}

const PublicPageHeader = ({
  title,
  slogan = "Institutional website",
  icon,
  description,
  breadcrumbs,
  actions,
  className = "",
  counter,
  counterLabel = "Items",
  specialLabel,
  specialData,
}: PublicPageHeaderProps) => {
  const [settings, setSettings] = useState<
    Awaited<ReturnType<typeof getPublicInstitutionSettings>> | undefined
  >();
  const [loading, setLoading] = useState(false);

  const { data: themes } = usePublicApiQuery({
    key: [...PUBLIC_API_KEYS.THEME],
    queryFn: getActiveThemes,
  });

  console.log("Themes", themes);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getPublicInstitutionSettings();
        setSettings(data);
      } catch (error) {
        const status = (error as { response?: { status?: number } })?.response
          ?.status;
        console.log("Status", status);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const branding = settings?.branding;
  const leaders = settings?.leadershipMessages?.leaders;
  const leaderPrincipal = leaders?.find(
    (leader) => String(leader.role) === "PRINCIPAL",
  );
  const institution = settings?.institution;

  const logo = branding?.logo ?? "";

  const primaryColor = branding?.primaryColor || "#30a16c";

  const institutionName = institution?.name ?? "";

  return (
    <>
      {loading && (
        <div className="flex min-h-screen items-center justify-center">
          <LucideLoader className="animate-spin" /> Loading...
        </div>
      )}
      <header
        className={`relative isolate mb-6 overflow-hidden rounded-2xl border border-blue-100 bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-5 shadow-sm shadow-blue-950/5 sm:p-7 ${className}`}
      >
        {/* Decorative background elements */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 z-0 h-64 w-64 rounded-full border border-blue-200/50"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-16 z-0 h-48 w-48 rounded-full border border-blue-200/50"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between border-b border-blue-200/90 pb-3 mb-3">
            <div className="">
              {/* Breadcrumbs */}
              {breadcrumbs && breadcrumbs.length > 0 && (
                <nav
                  aria-label="Breadcrumb"
                  className="mb- flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-slate-500 sm:text-sm"
                >
                  {/* LOGO */}
                  {logo && <img src={logo} alt="Logo" className="h-14 w-14" />}

                  {breadcrumbs.map((item, index) => (
                    <span
                      key={`${item.label}-${index}`}
                      className="flex items-center gap-2"
                    >
                      {item.href ? (
                        <Link
                          to={item.href}
                          className="transition-colors hover:text-blue-700"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={
                            index === breadcrumbs.length - 1
                              ? "page"
                              : undefined
                          }
                          className="font-semibold text-slate-800"
                        >
                          {item.label}
                        </span>
                      )}

                      {index !== breadcrumbs.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </nav>
              )}
            </div>

            {/* Action Buttons */}

            {actions && (
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end uppercase">
                {actions}
              </div>
            )}
          </div>

          {/* Page heading */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-3 lg:max-w-7xl">
              {(slogan || specialLabel || specialData) && (
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-blue-700 lg:flex items-center justify-start lg:gap-x-6 gap-x-3 mt-3">
                  <span className="text-blue-700">{slogan}</span>{" "}
                  {specialLabel && specialData && "||"}
                  <span className="text-blue-700 font-semibold">
                    {specialLabel} {specialData}
                  </span>
                </p>
              )}

              <h1 className="lg:flex flex-wrap items-center gap-3 text-lg font-extrabold uppercase tracking-wide text-slate-900 sm:text-3xl lg:text-3xl">
                {icon && (
                  <span className="shrink-0 text-blue-600" aria-hidden="true">
                    {icon ? icon : null}
                  </span>
                )}

                {title && (
                  <span className="lg:flex grid items-center gap-x-4">
                    <span>{institutionName}</span>{" "}
                    <span className="text-emerald-500 hidden lg:flex">•</span>{" "}
                    <span style={{ color: primaryColor }}>{title}</span>
                  </span>
                )}

                {counter !== undefined && (
                  <Badge color="blue">
                    {counter} {counterLabel}
                  </Badge>
                )}
              </h1>

              {(description || leaderPrincipal?.message) && (
                <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                  {leaderPrincipal?.message || description}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default PublicPageHeader;
