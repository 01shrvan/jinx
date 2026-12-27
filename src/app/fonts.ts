import {
  Elsie_Swash_Caps,
  League_Gothic,
  Newsreader,
  Spline_Sans_Mono,
} from "next/font/google";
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

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
});

const gothic = League_Gothic({ subsets: ["latin"], variable: "--font-gothic" });

const spline = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-spline",
});

const elsie = Elsie_Swash_Caps({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-elsie",
});

export const fontVariables = [ukraine, newsreader, gothic, spline, elsie]
  .map((font) => font.variable)
  .join(" ");
