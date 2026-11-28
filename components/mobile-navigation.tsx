"use client"

import { useRef } from "react"
import { Menu } from "lucide-react"
import Link from "next/link"
import { navigation } from "@/lib/site"

export function MobileNavigation() {
  const menu = useRef<HTMLDetailsElement>(null)
  function close() {
    if (menu.current) menu.current.open = false
  }

  return (
    <details ref={menu} className="mobile-nav" onKeyDown={(event) => {
      if (event.key === "Escape" && menu.current?.open) {
        close()
        menu.current.querySelector("summary")?.focus()
      }
    }}>
      <summary aria-label="Open navigation"><Menu size={22} /></summary>
      <nav aria-label="Mobile navigation">
        {[...navigation, ["Project Builder", "/project-builder"]].map(([name, href]) => <Link key={href} href={href} onNavigate={close}>{name}</Link>)}
      </nav>
    </details>
  )
}
