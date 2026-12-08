export type JuiceFontSource = "google" | "adobe";
export type JuiceFontEntry = {
    family: string;
    url: string;
    source: JuiceFontSource;
};
export declare const TYPEKIT_URL = "https://use.typekit.net/iuv1iky.css";
export declare const JUICE_FONT_CATALOG: Record<string, JuiceFontEntry>;
