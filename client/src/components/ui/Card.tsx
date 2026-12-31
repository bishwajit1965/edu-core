import type { HTMLAttributes, ReactNode } from "react";
import Badge from "./Badge";
import { LucideX } from "lucide-react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  serial?: string | number;
  title?: string;
  description?: string;
  children?: ReactNode;
  counter?: string | number;
  onClose?: () => void;
}

const Card = ({
  serial,
  title,
  description,
  counter,
  children,
  className = "",
  onClose,
  ...props
}: CardProps) => {
  return (
    <section
      className={`relative rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
      {...props}
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close card"
          className="absolute right-1 top-1 text-gray-500 hover:text-gray-900 px-1.5 py-[px] border border-gray-400 rounded-full flex items-center justify-center cursor-pointer gap-x-2"
        >
          <span className="flex items-center justify-center pt-px text-xs">
            <LucideX size={12} />
            Close
          </span>
        </button>
      )}

      {(title || description || serial || counter) && (
        <div className="mb-4 pb-2 border-b border-gray-300 bg-base-300 p-5">
          <h2 className="flex items-center justify-start gap-2 text-lg font-semibold text-gray-900">
            {serial && (
              <span className="flex h-5 min-w-5 p-0.5 items-center justify-center rounded-full bg-gray-900 px-1 text-xs text-white font-thin">
                {serial}
              </span>
            )}
            <span className="flex items-center gap-2">{title}</span>

            {counter && <Badge>{counter} Items</Badge>}
          </h2>

          {description && (
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          )}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
};

export default Card;

// Example Usage
{
  /* <Card
  serial={1}
  title="Institution Information"
  description="Manage your institution's basic details."
>
  <p>Institution settings form goes here.</p>
</Card> */
}
