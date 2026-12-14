import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Badge from "../ui/Badge";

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
  return (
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
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 border-b border-blue-200/90 pb-3 text-xs font-medium tracking-wide text-slate-500 sm:text-sm"
          >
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
                      index === breadcrumbs.length - 1 ? "page" : undefined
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

        {/* Page heading */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-2 lg:max-w-7xl">
            {(slogan || specialLabel || specialData) && (
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-blue-700 lg:flex items-center justify-between lg:gap-x-8 gap-x-4">
                <span className="text-blue-700">{slogan}</span>{" "}
                {specialLabel && specialData && "||"}
                <span className="text-blue-700 font-semibold">
                  {specialLabel} {specialData}
                </span>
              </p>
            )}

            <h1 className="flex flex-wrap items-center gap-3 text-lg font-extrabold uppercase tracking-wide text-slate-900 sm:text-3xl lg:text-4xl">
              {icon && (
                <span className="shrink-0 text-blue-600" aria-hidden="true">
                  {icon}
                </span>
              )}

              {title && <span>{title}</span>}

              {counter !== undefined && (
                <Badge color="blue">
                  {counter} {counterLabel}
                </Badge>
              )}
            </h1>

            {description && (
              <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                {description}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
              {actions}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default PublicPageHeader;

// import type { ReactNode } from "react";
// import { Link } from "react-router-dom";
// import Badge from "../ui/Badge";

// interface BreadcrumbItem {
//   label: string;
//   href?: string;
// }

// interface PublicPageHeaderProps {
//   title: string;
//   slogan?: string;
//   description?: string;
//   breadcrumbs?: BreadcrumbItem[];
//   actions?: ReactNode;
//   className?: string;
//   icon?: ReactNode;
//   counterLabel?: string;
//   counter?: number;
// }

// const PublicPageHeader = ({
//   title,
//   slogan = "Institutional website",
//   icon,
//   description,
//   breadcrumbs,
//   actions,
//   className = "",
//   counterLabel,
//   counter,
// }: PublicPageHeaderProps) => {
//   return (
//     <header
//       className={`relative isolate mb-4 overflow-hidden rounded-2xl border border-blue-900/20 bg-linear-to-br from-slate-950 via-blue-950 to-indigo-950 p-5 text-white shadow-xl shadow-blue-950/10 sm:p-7 ${className}`}
//     >
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute -right-12 -top-24 z-0 h-64 w-64 rounded-full border border-white/10"
//       />
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute -right-4 -top-16 z-0 h-48 w-48 rounded-full border border-white/10"
//       />

//       <div className="relative z-10">
//         {breadcrumbs && breadcrumbs.length > 0 && (
//           <nav
//             aria-label="Breadcrumb"
//             className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium tracking-wide text-blue-100/70 sm:text-sm border-b-2 pb-2 border-gray-700"
//           >
//             {breadcrumbs.map((item, index) => (
//               <span
//                 key={`${item.label}-${index}`}
//                 className="flex items-center gap-2"
//               >
//                 {item.href ? (
//                   <Link
//                     to={item.href}
//                     className="transition-colors hover:text-white"
//                   >
//                     {item.label}
//                   </Link>
//                 ) : (
//                   <span
//                     aria-current={
//                       index === breadcrumbs.length - 1 ? "page" : undefined
//                     }
//                     className="font-semibold text-white/90"
//                   >
//                     {item.label}
//                   </span>
//                 )}

//                 {index !== breadcrumbs.length - 1 && (
//                   <span aria-hidden="true" className="text-white/30">
//                     /
//                   </span>
//                 )}
//               </span>
//             ))}
//           </nav>
//         )}

//         <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
//           <div className="min-w-0 lg:max-w-3xl space-y-2">
//             {slogan && (
//               <p className="mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-blue-200">
//                 {slogan ? slogan : "Institutional website"}
//               </p>
//             )}

//             <h1 className="inline-flex flex-wrap items-center gap-3 text-2xl font-extrabold text-white sm:text-3xl lg:text-4xl tracking-wide uppercase">
//               {icon && (
//                 <span className="shrink-0 text-teal-300" aria-hidden="true">
//                   {icon}
//                 </span>
//               )}
//               {title && <span>{title}</span>}
//               {counter !== undefined && (
//                 <Badge color="blue">
//                   {counter}
//                   {counterLabel || " Items"}
//                 </Badge>
//               )}
//             </h1>
//             {description && (
//               <p className="mt-2 max-w-3xl text-sm leading-6 text-blue-100/80 sm:text-base sm:leading-7">
//                 {description}
//               </p>
//             )}
//           </div>

//           {actions && (
//             <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
//               {actions}
//             </div>
//           )}
//         </div>
//       </div>
//     </header>
//   );
// };

// export default PublicPageHeader;
