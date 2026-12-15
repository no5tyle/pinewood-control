// qStored's app switcher and top bar, custom elements from public/qstored-switcher.js and public/qs-frame.js
import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "qs-app-switcher": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { current?: string };
      // qStored's top bar, from public/qs-frame.js
      "qs-frame": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        class?: string; brand?: string; "brand-sub"?: string; "brand-href"?: string; version?: string; nav?: string;
      };
      // The page's shape while its data loads, from public/qs-loading.js
      "qs-loading": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        layout?: "page" | "table" | "list" | "cards" | "form" | "lines"; rows?: number; label?: string; bare?: "";
      };
    }
  }
}
