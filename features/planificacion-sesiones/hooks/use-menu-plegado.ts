import * as React from "react";
import { useSidebar } from "@/components/ui/sidebar";

/** Pliega el menú lateral mientras la pantalla está abierta y al salir lo deja como estaba. */
export function useMenuPlegado() {
  const { open, setOpen } = useSidebar();
  const menu = React.useRef({ open, setOpen });
  React.useEffect(() => {
    menu.current = { open, setOpen };
  });
  React.useEffect(() => {
    const estaba = menu.current.open;
    menu.current.setOpen(false);
    return () => menu.current.setOpen(estaba);
  }, []);
}
