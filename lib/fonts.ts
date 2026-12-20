import {
  Archivo,
  Bodoni_Moda,
  Cormorant_Garamond,
  DM_Serif_Display,
  Epilogue,
  Instrument_Serif,
  Inter,
  Josefin_Sans,
  Lora,
  Manrope,
  Montserrat,
  Outfit,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
  Red_Hat_Display,
  Sora,
  Space_Grotesk,
  Syne,
  Unbounded,
  Urbanist,
} from "next/font/google";

/*
 * Every title font the theme picker offers. Only the one in use is downloaded by visitors' browsers;
 * the rest are declared but never fetched. Not preloaded, since which one is used depends on the saved theme.
 * (Next.js needs each loader called with literal options and assigned to its own const.)
 */
export const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

const jakarta = Plus_Jakarta_Sans({ variable: "--font-t-jakarta", subsets: ["latin"], display: "swap", preload: false });
const syne = Syne({ variable: "--font-t-syne", subsets: ["latin"], display: "swap", preload: false });
const instrument = Instrument_Serif({ variable: "--font-t-instrument", weight: "400", subsets: ["latin"], display: "swap", preload: false });
const outfit = Outfit({ variable: "--font-t-outfit", subsets: ["latin"], display: "swap", preload: false });
const sora = Sora({ variable: "--font-t-sora", subsets: ["latin"], display: "swap", preload: false });
const dmserif = DM_Serif_Display({ variable: "--font-t-dmserif", weight: "400", subsets: ["latin"], display: "swap", preload: false });
const space = Space_Grotesk({ variable: "--font-t-space", subsets: ["latin"], display: "swap", preload: false });
const unbounded = Unbounded({ variable: "--font-t-unbounded", subsets: ["latin"], display: "swap", preload: false });
const playfair = Playfair_Display({ variable: "--font-t-playfair", subsets: ["latin"], display: "swap", preload: false });
const manrope = Manrope({ variable: "--font-t-manrope", subsets: ["latin"], display: "swap", preload: false });
const urbanist = Urbanist({ variable: "--font-t-urbanist", subsets: ["latin"], display: "swap", preload: false });
const montserrat = Montserrat({ variable: "--font-t-montserrat", subsets: ["latin"], display: "swap", preload: false });
const poppins = Poppins({ variable: "--font-t-poppins", weight: ["500", "600", "700"], subsets: ["latin"], display: "swap", preload: false });
const redhat = Red_Hat_Display({ variable: "--font-t-redhat", subsets: ["latin"], display: "swap", preload: false });
const epilogue = Epilogue({ variable: "--font-t-epilogue", subsets: ["latin"], display: "swap", preload: false });
const josefin = Josefin_Sans({ variable: "--font-t-josefin", subsets: ["latin"], display: "swap", preload: false });
const archivo = Archivo({ variable: "--font-t-archivo", subsets: ["latin"], display: "swap", preload: false });
const cormorant = Cormorant_Garamond({ variable: "--font-t-cormorant", subsets: ["latin"], display: "swap", preload: false });
const bodoni = Bodoni_Moda({ variable: "--font-t-bodoni", subsets: ["latin"], display: "swap", preload: false });
const lora = Lora({ variable: "--font-t-lora", subsets: ["latin"], display: "swap", preload: false });

/** Class names that define every font's CSS variable on <html>. */
export const fontVariables = [inter, jakarta, syne, instrument, outfit, sora, dmserif, space, unbounded, playfair, manrope, urbanist, montserrat, poppins, redhat, epilogue, josefin, archivo, cormorant, bodoni, lora].map((f) => f.variable).join(" ");
