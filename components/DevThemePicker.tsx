"use client";

import dynamic from "next/dynamic";

/**
 * Loads the theme picker only in development. NODE_ENV is fixed at build time, so production builds
 * drop the picker (and its save action) completely: visitors never download it.
 */
export const DevThemePicker =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("./ThemePicker").then((m) => m.ThemePicker), { ssr: false })
    : () => null;
