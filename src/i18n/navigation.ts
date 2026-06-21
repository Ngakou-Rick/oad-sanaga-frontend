import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Wrappers types et conscients de la locale : a utiliser PARTOUT a la place
// des equivalents next/navigation et next/link.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
