"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface NavItem {
  href: string;
  label: string;
  isCurrent?: boolean;
}

interface MobileNavProps {
  items: NavItem[];
  menuLabel: string;
  closeLabel: string;
  navLabel: string;
}

export function MobileNav({ items, menuLabel, closeLabel, navLabel }: MobileNavProps) {
  const [open, setOpen] = React.useState(false);
  const menuId = "mobile-primary-nav";
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <Button
        ref={triggerRef}
        variant="outline"
        size="icon"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? closeLabel : menuLabel}
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </Button>

      {open ? (
        <nav
          id={menuId}
          aria-label={navLabel}
          className="absolute inset-x-0 top-full z-50 border-b bg-background px-4 py-4 shadow-lg"
        >
          <ul className="container flex flex-col gap-1 px-0">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.isCurrent ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
