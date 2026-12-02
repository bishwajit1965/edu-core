import { Mail, Phone } from "lucide-react";
import type { PublicInstitutionSettings } from "../../../../settings/settingsApi";
import type { Theme } from "../../../../theme/themeApi";
import type { Notice } from "../../../../notice/noticeApi";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";

interface InstitutionalHeaderTopStripProps {
  settings: PublicInstitutionSettings;
  themes: Theme[];
  notices: Notice[];
}

const InstitutionalHeaderTopStripLinkBar = ({
  settings,
  themes,
}: InstitutionalHeaderTopStripProps) => {
  const { institution, branding, contact, social, features } = settings;

  // THEME SELECTED
  const theme = themes.find((item) => item?.slug === settings.website?.theme);

  // CONFIG DESTRUCTURED
  const colors = theme?.config?.colors;
  const layout = theme?.config?.layout;
  const header = layout?.header;

  // COLORS DESTRUCTURED
  const primaryColor = colors?.primary || branding?.primaryColor || "#123B83";

  const accentColor = colors?.accent || "#CCFBF1";

  const secondaryColor = colors?.secondary || "#0D9488";

  const mutedColor = colors?.muted || "#756E62";

  const backgroundColor = colors?.background || "#F8F5ED";

  const textColor = colors?.text || "#FFFFFF";

  // const backgroundImage = header?.image?.url;
  const backgroundImage = header?.image?.url || theme?.preview?.url;

  const showLogo = header?.showLogo !== false;
  const showInstitutionName = header?.showInstitutionName !== false;
  const showTopBar = header?.showTopBar !== false;

  const headerLayout = header?.layout || "classic";

  // Header configuration
  const headerConfig = layout?.header;
  const email = contact?.email || institution?.email;
  const phone = contact?.phone || institution?.phone;
  const address = contact?.address;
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
      }
    : {
        background: `linear-gradient(120deg, ${primaryColor}, ${secondaryColor})`,
      };

  console.log("Settings", settings);

  return (
    <div
      className="bg-base-300 text-white min-h-12 shadow border-t border-b border-white/20 z-50"
      style={{ backgroundColor: accentColor }}
    >
      {headerConfig?.showTopBar !== false && (
        <div
          className="text-white md:block mx-auto rounded-t-sm"
          style={{
            // backgroundColor: primaryColor || "#123b83",
            maxWidth: layout?.maxWidth || "1280px",
            color: primaryColor,
          }}
        >
          <div className="flex items-center lg:justify-between justify-evenly lg:px-0 py-3 text-sm">
            <div className="lg:flex grid flex-wrap items-center gap-6">
              {}
              {contact?.phone && (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center gap-2"
                >
                  <Phone size={16} />
                  {contact.phone}
                </a>
              )}

              {contact?.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2"
                >
                  <Mail size={16} />
                  {contact.email}
                </a>
              )}
            </div>

            <div className="lg:flex grid items-center gap-5">
              {features?.notices && <a href="#notices">Notices</a>}
              {features?.events && <a href="#events">Events</a>}
              {features?.literaryCorner && (
                <a href="#literary">Literary Corner</a>
              )}

              <div className="flex items-center gap-3 border-l border-white/20 pl-5">
                {social?.facebook && (
                  <a
                    href={social?.facebook}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                  >
                    <FaFacebook />
                  </a>
                )}
                {social?.youtube && (
                  <a
                    href={social?.youtube}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                  >
                    <FaYoutube size={18} />
                  </a>
                )}
                {social?.instagram && (
                  <a
                    href={social?.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                  >
                    <FaInstagram />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstitutionalHeaderTopStripLinkBar;
