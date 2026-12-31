import { X } from "lucide-react";
import { cn } from "../../utils/utils.js";
import type { ReactNode } from "react";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
  showClose?: boolean;
  icon?: ReactNode;
};

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  className,
  showClose = true,
  icon,
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : "Dialog"}
        className={cn(
          "bg-base-100 rounded-xl shadow-xl lg:w-[95%] w-[96%] max-w-lg relative lg:text-lg text-xs flex flex-col max-h-[90vh]",
          className,
        )}
      >
        {showClose && (
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-gray-500 hover:text-black dark:hover:text-white"
          >
            <X className="w-6 h-6 bg-base-200 hover:bg-base-300 rounded-full p-1 text-base-content shadow-sm border border-base-content/15 cursor-pointer hover:text-red-500" />
          </button>
        )}
        {title && (
          <div className="bg-base-300 border-b border-base-content/20 rounded-t-xl px-4 py-2.5 shadow">
            <h2 className="lg:text-xl text-lg font-bold flex items-center gap-x-4">
              {icon ? icon : null} {title}
            </h2>
          </div>
        )}

        {/* Body Content */}
        <div className="overflow-y-auto lg:p-4 p-2">{children}</div>

        {/* Footer */}
        <div className="h-8 bg-base-300 rounded-b-xl flex items-center justify-between px-4 py-1.5">
          <div className="">
            <p className="text-xs uppercase tracking-[0.2rem] text-indigo-500">
              EDU CORE
            </p>
          </div>
          {showClose && (
            <button
              onClick={onClose}
              className="absolute right-2 text-gray-500 hover:text-black dark:hover:text-white"
            >
              <X className="w-6 h-6 bg-base-200 hover:bg-base-300 rounded-full p-1 text-base-content shadow-sm border border-base-content/15 cursor-pointer hover:text-red-500" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
