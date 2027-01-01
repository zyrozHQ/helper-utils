import Link from "next/link";
import { CommandBar } from "../../features/command-bar/command-bar";
import { ThemeSwitch } from "../../features/theme/theme-switch";
import { Logo } from "./logo";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="HelperUtils home">
        <Logo />
        <span>HelperUtils</span>
      </Link>
      <CommandBar />
      <ThemeSwitch />
    </header>
  );
}
