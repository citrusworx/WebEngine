export type DocHeading = {
  id: string;
  text: string;
  level: number;
};

export type DocPage = {
  id: string;
  title: string;
  href: string;
  source: string;
  group: string;
  html: string;
  toc: DocHeading[];
};

export type DocNavItem = {
  id: string;
  title: string;
  href: string;
};

export type DocNavGroup = {
  id: string;
  label: string;
  items: DocNavItem[];
};

export type DocsCatalog = {
  defaultPageId: string;
  pages: Record<string, DocPage>;
  nav: DocNavGroup[];
};
