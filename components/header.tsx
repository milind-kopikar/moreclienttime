"use client";

import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { site } from "@/lib/site";
import { Call } from "./contact";

export function Wordmark() {
  const [name, ...rest] = site.name.split(" ");
  return (
    <a href="/" className="wordmark" aria-label={site.name + " home"}>
      {site.logo && <img width={40} height={40} src={site.logo} alt="" />}
      {name}
      {rest.length > 0 && <span> {rest.join(" ")}</span>}
    </a>
  );
}
export function Header() {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      className="topbar"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="wrap">
        <Wordmark />
        <nav
          id="main-menu"
          aria-label="Main"
          className={expanded ? "expanded" : ""}
          onClick={() => setExpanded(false)}
        >
          <a href="/#assessment">Assessment</a>
          <a href="/#services">Services</a>
          <a href="/blog">Guides</a>
          <a href="/#about">About Us</a>
        </nav>
        <div
          className="nav-buttons flex items-center"
          onClick={(event) => {
            if (!toggle.current?.contains(event.target as Node))
              setExpanded(false);
          }}
        >
          <Call source="header" />
          <button
            className="menu-toggle"
            ref={toggle}
            aria-label={expanded ? "Close menu" : "Open menu"}
            aria-expanded={expanded}
            aria-controls="main-menu"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
