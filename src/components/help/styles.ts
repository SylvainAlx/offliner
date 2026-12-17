import { getLanguage } from "../../i18n/locale";

export const text = "m-0 text-[0.86rem] leading-normal text-(--gray-600)";
export const list = "m-0 grid list-none gap-1.5 p-0";
export const bullet =
  "relative pl-4 text-[0.86rem] leading-normal text-(--gray-600) before:absolute before:left-0.5 before:top-[0.6em] before:size-1.5 before:rounded-full before:bg-(--accent-border) before:content-['']";

export const format = (value: number) => value.toLocaleString(getLanguage());
