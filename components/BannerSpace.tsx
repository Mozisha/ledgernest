/**
 * Extra space at the top of a page header while the Self Assessment banner shows above the navbar, so the logo never
 * sits on the headline. The banner sets --sa-banner to its own height (0 when hidden or closed).
 */
export function BannerSpace() {
  return <div aria-hidden className="h-(--sa-banner) shrink-0" />;
}
