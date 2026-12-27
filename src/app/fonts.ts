import { Funnel_Display, Spline_Sans_Mono } from "next/font/google";
import localFont from "next/font/local";

const ukraine = localFont({
  src: [
    { path: "../fonts/e-Ukraine-Light.otf", weight: "300" },
    { path: "../fonts/e-Ukraine-Regular.otf", weight: "400" },
    { path: "../fonts/e-Ukraine-Medium.otf", weight: "500" },
    { path: "../fonts/e-Ukraine-Bold.otf", weight: "700" },
  ],
  variable: "--font-ukraine",
});

const funnel = Funnel_Display({
  subsets: ["latin"],
  variable: "--font-gothic",
});

const spline = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-spline",
});

export const fontVariables = [ukraine, funnel, spline]
  .map((font) => font.variable)
  .join(" ");
