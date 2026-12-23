/**
 * Affiliate boxes stay off until real program IDs and product URLs are added.
 * Leave this false, and leave the product lists empty, so the live site shows
 * no placeholder or dead commission links.
 */
export const AFFILIATES_ENABLED = false;

export type AffiliateItem = {
  name: string;
  href: string;
  note: string;
};

export const affiliateGear: AffiliateItem[] = [];
export const affiliateToolsMentioned: AffiliateItem[] = [];
