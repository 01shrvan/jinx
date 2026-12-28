"use client";

import { WentWrong, type WentWrongProps } from "@/components/common/went-wrong";
import { BRAND } from "@/lib/brand";
import { fontVariables } from "./fonts";
import "./globals.css";

export default function GlobalError(props: WentWrongProps) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <title>{`Something broke | ${BRAND}`}</title>
        <WentWrong {...props} />
      </body>
    </html>
  );
}
