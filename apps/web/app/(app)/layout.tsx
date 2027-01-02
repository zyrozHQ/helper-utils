import { SiteHeader } from "../../src/components/ui/site-header";

/** The workbench and the tool pages share the app's header, with the command bar. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
