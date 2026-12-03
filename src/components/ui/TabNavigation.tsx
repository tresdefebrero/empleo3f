import type { ReactNode } from "react";
import { Link } from "./Link";
import { focus } from "./focus.styles";
import { navigation } from "./Tabs.styles";

export function TabNavigation({
  label,
  items,
  current,
  className,
  variant = "text",
}: {
  label: string;
  items: readonly {
    value: string;
    label: ReactNode;
    href: string;
  }[];
  current: string;
  className?: string;
  variant?: keyof typeof navigation;
}) {
  const styles = navigation[variant];

  return (
    <nav
      aria-label={label}
      className={[styles.list, className].filter(Boolean).join(" ")}
    >
      {items.map(({ value, label: itemLabel, href }) => (
        <Link
          key={value}
          href={href}
          aria-current={value === current ? "page" : undefined}
          className={
            (value === current ? styles.active : styles.inactive) + " " + focus
          }
        >
          {itemLabel}
        </Link>
      ))}
    </nav>
  );
}
