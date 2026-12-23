"use client";

import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import { site } from "@/lib/site";

/**
 * The client's Cal.com booking page, built into the site so visitors pick a time without leaving.
 * Coloured with the site theme's main colour.
 */
export function BookingCalendar({ brand }: { brand: string }) {
  useEffect(() => {
    (async () => {
      const cal = await getCalApi({ namespace: "10min" });
      cal("ui", {
        theme: "light",
        hideEventTypeDetails: false,
        layout: "month_view",
        cssVarsPerTheme: { light: { "cal-brand": brand }, dark: { "cal-brand": brand } },
      });
    })();
  }, [brand]);

  return (
    <Cal
      namespace="10min"
      calLink={site.booking.calLink}
      style={{ width: "100%", height: "100%", overflow: "scroll" }}
      config={{ layout: "month_view", useSlotsViewOnSmallScreen: "true", theme: "light" }}
    />
  );
}
