import type { HTMLAttributes, ReactNode } from "react";
import Badge from "./Badge";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  serial?: string | number;
  title?: string;
  description?: string;
  children?: ReactNode;
  counter?: string | number;
}

const Card = ({
  serial,
  title,
  description,
  counter,
  children,
  className = "",
  ...props
}: CardProps) => {
  return (
    <section
      className={`rounded-lg border border-gray-200 bg-white p-5 shadow-sm ${className}`}
      {...props}
    >
      {(title || description || serial || counter) && (
        <div className="mb-4">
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

      {children}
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
