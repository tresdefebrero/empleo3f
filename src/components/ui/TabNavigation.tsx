import type { TabNavigationProps, TabNavigationVariant } from "@/types/ui/tab-navigation";
import { cardVariants } from "./Card";
import { Link } from "./Link";

const navigation = {
  text: {
    list: "flex flex-wrap gap-4",
    active: "font-bold",
    inactive: "text-blue underline underline-offset-[3px]",
  },
  segmented: {
    list: cardVariants.surface + " inline-flex gap-1 p-1",
    active: "rounded-md bg-navy px-3 py-1.5 text-sm font-semibold text-white",
    inactive:
      "rounded-md px-3 py-1.5 text-sm font-semibold text-navy hover:bg-mint",
  },
} satisfies Record<TabNavigationVariant, { list: string; active: string; inactive: string }>;

export function TabNavigation({
  label,
  items,
  current,
  className,
  variant = "text",
}: TabNavigationProps) {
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
            (value === current ? styles.active : styles.inactive) +
            " keyboard-focus"
          }
        >
          {itemLabel}
        </Link>
      ))}
    </nav>
  );
}
