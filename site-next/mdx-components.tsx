import type { MDXComponents } from "mdx/types";

import { hrefPagina } from "@/components/divine/navegacao";

export function useMDXComponents(): MDXComponents {
  return {
    a: ({ href, ...props }) => <a {...props} href={href && hrefPagina(href)} />,
  };
}
