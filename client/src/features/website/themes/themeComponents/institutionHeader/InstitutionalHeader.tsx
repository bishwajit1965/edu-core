import {
  LucideGlobe,
  LucideMailPlus,
  LucideMapPinPlus,
  LucidePhoneCall,
} from "lucide-react";
import type { PublicInstitutionSettings } from "../../../../settings/settingsApi";
import type { Theme } from "../../../../theme/themeApi";

interface InstitutionalHeaderProps {
  settings: PublicInstitutionSettings;
  themes: Theme[];
}

const InstitutionalHeader = ({
  settings,
  themes,
}: InstitutionalHeaderProps) => {
  const { institution, branding, contact, social } = settings;

  const theme = themes.find((item) => item?.slug === settings.website?.theme);

  const colors = theme?.config?.colors;
  const layout = theme?.config?.layout;
  const header = layout?.header;

  const primaryColor = colors?.primary || branding?.primaryColor || "#123B83";

  const secondaryColor = colors?.secondary || "#0D9488";

  const textColor = colors?.text || "#FFFFFF";

  // const backgroundImage = header?.image?.url;
  const backgroundImage = header?.image?.url || theme?.preview?.url;

  const showLogo = header?.showLogo !== false;
  const showInstitutionName = header?.showInstitutionName !== false;
  const showTopBar = header?.showTopBar !== false;

  const headerLayout = header?.layout || "classic";

  const email = contact?.email || institution?.email;
  const phone = contact?.phone || institution?.phone;
  const address = contact?.address;
  const url = institution?.website || "";

  const backgroundStyle = backgroundImage
    ? {
        backgroundImage: `
          linear-gradient(
            90deg,
            rgba(8, 24, 52, 0.92) 0%,
            rgba(8, 24, 52, 0.76) 55%,
            rgba(8, 24, 52, 0.48) 100%
          ),
          url("${backgroundImage}")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }
    : {
        background: `linear-gradient(120deg, ${secondaryColor}, ${primaryColor})`,
      };

  return (
    <header className="w-full">
      {/* INSTITUTIONAL BANNER */}
      <section className="" style={backgroundStyle}>
        <div className="relative mx-auto flex min-h-52 max-w-7xl items-center lg:py-8 py-4">
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_auto]">
            {/* LEFT: INSTITUTION IDENTITY */}
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
              {showLogo && (
                <div className="flex h-36 w-36 shrink- items-center justify-center rounded-full border border-white bg-white shadow-xl">
                  {branding?.logo ? (
                    <img
                      src={branding.logo}
                      alt={`${institution?.name || "Institution"} logo`}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className="text-4xl font-bold"
                      style={{ color: primaryColor }}
                    >
                      {institution?.name?.charAt(0) || "E"}
                    </span>
                  )}
                </div>
              )}

              {showInstitutionName && (
                <div>
                  <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                    {institution?.institutionType || "Educational Institution"}
                  </p>

                  <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-3xl lg:text-5xl uppercase tracking-wider">
                    {institution?.name}
                  </h1>

                  {institution?.establishedYear && (
                    <p className="mt-2 text-sm text-white/80">
                      Established {institution.establishedYear}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT: CONTACT INFORMATION */}
            <div className="flex flex-col items-center gap-3 text-sm text-white sm:flex-row sm:flex-wrap lg:flex-col lg:items-start lg:border-l lg:border-white/30 lg:pl-8">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                    {/* ☎ */}
                    <LucidePhoneCall size={20} />
                  </span>
                  {phone}
                </a>
              )}

              {email && (
                <a href={`mailto:${email}`} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                    {/* ✉ */}
                    <LucideMailPlus size={20} />
                  </span>
                  {email}
                </a>
              )}

              {url && (
                <a href={`mailto:${url}`} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                    {/* ✉ */}
                    <LucideGlobe size={20} />
                  </span>
                  {url}
                </a>
              )}

              {address && (
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15">
                    {/* ⌖ */}
                    <LucideMapPinPlus size={20} />
                  </span>
                  <span className="max-w-xs">{address}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </header>
  );
};

export default InstitutionalHeader;
