import {
  LayoutDashboard,
  BellRing,
  BookOpen,
  UsersRound,
  Palette,
  LucideSettings,
  Settings2,
  ShieldCheck,
  ShieldUser,
  LucideUserCog,
  LucideFileBraces,
  LucideCamera,
  LucideGraduationCap,
  BookOpenCheckIcon,
  ClipboardListIcon,
  LucideCertificate,
  LucideFilePenLine,
} from "lucide-react";
import { NavLink } from "react-router-dom";
interface SideNavProps {
  onNavigate?: () => void;
}

const SideNav = ({ onNavigate }: SideNavProps) => {
  const size = 18; // Set the desired size for the icons
  const menuItems = [
    {
      id: 1,
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: <LayoutDashboard size={size} />,
    },
    {
      id: 2,
      name: "Users",
      path: "/admin/dashboard/users",
      icon: <UsersRound size={size} />,
    },
    {
      id: 3,
      name: "Settings",
      path: "/admin/dashboard/settings",
      icon: <Settings2 size={size} />,
    },
    {
      id: 4,
      name: "Students",
      path: "/admin/dashboard/students",
      icon: <LucideUserCog size={size} />,
    },
    {
      id: 5,
      name: "Notice",
      path: "/admin/dashboard/notice-management",
      icon: <BellRing size={size} />,
    },
    {
      id: 6,
      name: "Test",
      path: "/admin/dashboard/test",
      icon: <LucideSettings size={size} />,
    },
    {
      id: 7,
      name: "Themes",
      path: "/admin/dashboard/theme-management",
      icon: <Palette size={size} />,
    },
    {
      id: 8,
      name: "Subjects",
      path: "/admin/dashboard/subject-configuration-management",
      icon: <BookOpen size={size} />,
    },
    {
      id: 9,
      name: "Roles",
      path: "/admin/dashboard/role-management",
      icon: <LucideSettings size={size} />,
    },
    {
      id: 10,
      name: "Permission",
      path: "/admin/dashboard/permission-management",
      icon: <ShieldCheck size={size} />,
    },
    {
      id: 11,
      name: "Admission Instructions",
      path: "/admin/dashboard/admission-instruction-management",
      icon: <LucideFileBraces size={size} />,
    },
    {
      id: 12,
      name: "Roles & Permission",
      path: "/admin/dashboard/role-permission-management",
      icon: <ShieldUser size={size} />,
    },
    {
      id: 13,
      name: "Gallery",
      path: "/admin/dashboard/gallery-management",
      icon: <LucideCamera size={size} />,
    },
    {
      id: 14,
      name: "Testimonial",
      path: "/admin/dashboard/testimonial-management",
      icon: <LucideCertificate size={size} />,
    },
    {
      id: 15,
      name: "Academic Programme",
      path: "/admin/dashboard/academic-programme-management",
      icon: <LucideGraduationCap size={size} />,
    },
    {
      id: 16,
      name: "Admission Programme",
      path: "/admin/dashboard/admission-programme-management",
      icon: <BookOpenCheckIcon size={size} />,
    },
    {
      id: 17,
      name: "Application Programme",
      path: "/admin/dashboard/student-application-management",
      icon: <ClipboardListIcon size={size} />,
    },
    {
      id: 18,
      name: "Class Routine",
      path: "/admin/dashboard/class-routine-management",
      icon: <LucideFilePenLine size={size} />,
    },
  ];

  return (
    <>
      <div className="mb-2">
        <h2 className="lg:text-xl font-bold ">Navigation</h2>
      </div>
      <div className="">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <NavLink
                to={item.path}
                end={item.path === "/admin/dashboard"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-2 rounded transition text-sm ${
                    isActive
                      ? "bg-slate-200 text-slate-900 text-sm"
                      : "hover:bg-slate-300 hover:text-slate-900 text-sm"
                  }`
                }
              >
                {item.icon} {item.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default SideNav;
