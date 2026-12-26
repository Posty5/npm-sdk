import { ILinkAccessInput, ILinkHealthInput, ILinkPixel, ILinkRoutingRule, ILinkUtm, ILinkVariant, LinkPixelsMode } from './link-rules';

export * from './link-rules';
export * from './link-campaign';

/**
 * Content of the interstitial page a visitor sees when `isEnableLandingPage`
 * is true (instead of being redirected straight to `baseUrl`).
 */
export interface IPageInfo {
    /** Page title. Left out or empty, the destination page's own title is used. */
    title?: string;
    /** Page description. Left out or empty, the destination page's own description is used. */
    description?: string;
    descriptionIsHtmlFile?: boolean;
}

/**
 * Which page visitors see while `isEnableLandingPage` is true.
 *
 * - `confirm`: the destination, your title and description, and a Continue button.
 * - `auto`: a short redirect page that loads your Google Analytics and pixels,
 *   then forwards by itself in under a second.
 */
export type LandingPageMode = 'confirm' | 'auto';

export interface ICreateShortLinkRequest {
    name?: string | null;
    /**
     * Destination URL. Must start with `http://` or `https://`; anything else is
     * refused with "The URL must start with http:// or https://".
     */
    baseUrl: string;
    refId?: string | null;
    /**
     * @deprecated Use `tags`. The API treats it as `tags[0]`; when both are
     * sent, `tags` wins.
     */
    tag?: string | null;
    /** ≤ 10 tags, each 1 – 40 chars, unique case-insensitively. `null` / `[]` removes them. */
    tags?: string[] | null;
    /** Campaign (24-hex id) the link belongs to; `""` / `null` detaches. Feature key `urlShortener.campaigns`. */
    campaignId?: string | null;
    /** Start / stop / visit limit / password. On update merged field by field. */
    access?: ILinkAccessInput | null;
    /** ≤ 20 ordered routing rules; omitted keeps, `null` / `[]` clears. */
    routing?: ILinkRoutingRule[] | null;
    /** 0 or 2 – 5 A/B variants; omitted keeps, `null` / `[]` clears. */
    variants?: ILinkVariant[] | null;
    /** UTM parameters. Feature key `urlShortener.utmBuilder`. */
    utm?: ILinkUtm | null;
    /** ≤ 5 retargeting pixels, one per provider. Feature key `urlShortener.retargetingPixels`. */
    pixels?: ILinkPixel[] | null;
    /** Must be `true` when pixels are first set (lawful-basis attestation). */
    pixelsConsentAcknowledged?: boolean;
    /**
     * Whose pixels the link uses: `account` (the ones in account settings, only on
     * a page the link opens), `own` (its `pixels`) or `none`. Left out: `own` when
     * the link has pixels, otherwise `account`.
     */
    pixelsMode?: LinkPixelsMode;
    /** Destination health monitoring. Feature key `healthMonitor`. */
    health?: ILinkHealthInput;
    /**
     * QR code template the link's QR image is rendered with.
     *
     * Required when calling with an API key — every SDK call does; the API
     * refuses a create without it. Pick one of your templates on the
     * dashboard templates page (https://studio.posty5.com/qr-code-templates).
     */
    templateId: string;
    customLandingId?: string | null;
    /**
     * Show a page before the redirect; `landingPageMode` picks which one.
     * Default `false` (direct redirect).
     */
    isEnableLandingPage?: boolean;
    /** Which page, while `isEnableLandingPage` is true. Default `confirm`. */
    landingPageMode?: LandingPageMode | null;
    /**
     * Android destination (deep link) opened instead of `baseUrl` on Android.
     *
     * - Allowed schemes: `https:`, `http:` or an app scheme matching
     *   `^[a-z][a-z0-9+.-]*:` — never `javascript:`, `data:`, `vbscript:`,
     *   `file:`, `about:`, `blob:` ("The deep link URL is not allowed").
     *   Blocked-extension and phishing checks apply to http(s) values exactly
     *   as to `baseUrl`.
     * - Create: a supplied value wins; an empty/absent value falls back to the
     *   target page's `al:*` meta.
     * - `isSupportAndroidDeepUrl` always equals `!!androidUrl`.
     */
    androidUrl?: string | null;
    /**
     * iOS destination (deep link) opened instead of `baseUrl` on iOS.
     *
     * - Allowed schemes: `https:`, `http:` or an app scheme matching
     *   `^[a-z][a-z0-9+.-]*:` — never `javascript:`, `data:`, `vbscript:`,
     *   `file:`, `about:`, `blob:` ("The deep link URL is not allowed").
     *   Blocked-extension and phishing checks apply to http(s) values exactly
     *   as to `baseUrl`.
     * - Create: a supplied value wins; an empty/absent value falls back to the
     *   target page's `al:*` meta.
     * - `isSupportIOSDeepUrl` always equals `!!iosUrl`.
     */
    iosUrl?: string | null;
    /**
     * @deprecated Never accepted by the API; ignored by this SDK and removed in 5.0.0.
     */
    isEnableMonetization?: boolean | null;
    /** Texts of the `confirm` page; an empty one is filled from the destination page. */
    pageInfo?: IPageInfo;
}

export interface IUpdateShortLinkRequest {
    name?: string | null;
    /**
     * Destination URL. Must start with `http://` or `https://`; anything else is
     * refused with "The URL must start with http:// or https://".
     */
    baseUrl: string;
    refId?: string | null;
    /**
     * @deprecated Use `tags`. The API treats it as `tags[0]`; when both are
     * sent, `tags` wins.
     */
    tag?: string | null;
    /** ≤ 10 tags, each 1 – 40 chars, unique case-insensitively. `null` / `[]` removes them. */
    tags?: string[] | null;
    /** Campaign (24-hex id) the link belongs to; `""` / `null` detaches. Feature key `urlShortener.campaigns`. */
    campaignId?: string | null;
    /** Start / stop / visit limit / password. On update merged field by field. */
    access?: ILinkAccessInput | null;
    /** ≤ 20 ordered routing rules; omitted keeps, `null` / `[]` clears. */
    routing?: ILinkRoutingRule[] | null;
    /** 0 or 2 – 5 A/B variants; omitted keeps, `null` / `[]` clears. */
    variants?: ILinkVariant[] | null;
    /** UTM parameters. Feature key `urlShortener.utmBuilder`. */
    utm?: ILinkUtm | null;
    /** ≤ 5 retargeting pixels, one per provider. Feature key `urlShortener.retargetingPixels`. */
    pixels?: ILinkPixel[] | null;
    /** Must be `true` when pixels are first set (lawful-basis attestation). */
    pixelsConsentAcknowledged?: boolean;
    /**
     * Whose pixels the link uses: `account` (the ones in account settings, only on
     * a page the link opens), `own` (its `pixels`) or `none`. Left out: `own` when
     * the link has pixels, otherwise `account`.
     */
    pixelsMode?: LinkPixelsMode;
    /** Destination health monitoring. Feature key `healthMonitor`. */
    health?: ILinkHealthInput;
    /**
     * QR code template the link's QR image is rendered with.
     *
     * Required when calling with an API key — every SDK call does; the API
     * refuses an update without it. Pick one of your templates on the
     * dashboard templates page (https://studio.posty5.com/qr-code-templates).
     */
    templateId: string;
    templateType?: string | null;
    recaptcha?: string | null;
    /**
     * Show a page before the redirect; `landingPageMode` picks which one. Omit
     * it to keep the stored value.
     */
    isEnableLandingPage?: boolean | null;
    /** Omit it to keep the stored mode; `null` goes back to `confirm`. */
    landingPageMode?: LandingPageMode | null;
    /**
     * Android destination (deep link).
     *
     * - Allowed schemes: `https:`, `http:` or an app scheme matching
     *   `^[a-z][a-z0-9+.-]*:` — never `javascript:`, `data:`, `vbscript:`,
     *   `file:`, `about:`, `blob:` ("The deep link URL is not allowed").
     *   Blocked-extension and phishing checks apply to http(s) values exactly
     *   as to `baseUrl`.
     * - Update: key present → that value (`""`/`null` clears it); key absent and
     *   `baseUrl` changed → re-derived from the new target's meta; key absent
     *   and `baseUrl` unchanged → stored value kept.
     * - `isSupportAndroidDeepUrl` always equals `!!androidUrl`.
     */
    androidUrl?: string | null;
    /**
     * iOS destination (deep link).
     *
     * - Allowed schemes: `https:`, `http:` or an app scheme matching
     *   `^[a-z][a-z0-9+.-]*:` — never `javascript:`, `data:`, `vbscript:`,
     *   `file:`, `about:`, `blob:` ("The deep link URL is not allowed").
     *   Blocked-extension and phishing checks apply to http(s) values exactly
     *   as to `baseUrl`.
     * - Update: key present → that value (`""`/`null` clears it); key absent and
     *   `baseUrl` changed → re-derived from the new target's meta; key absent
     *   and `baseUrl` unchanged → stored value kept.
     * - `isSupportIOSDeepUrl` always equals `!!iosUrl`.
     */
    iosUrl?: string | null;
    /**
     * @deprecated Never accepted by the API; ignored by this SDK and removed in 5.0.0.
     */
    isEnableMonetization?: boolean | null;
    /** Landing-page content; title and description are required when the landing page is on. */
    pageInfo?: IPageInfo;
    subCategory?: number | null;
    createdFrom?: string | null;
}

export interface IListParams {

    /** Enter Part Or Full URL To Search */
    baseUrl?: string;
    /** Enter Name To Search */
    name?: string;
    /** Landing-page title to search for (partial match). */
    "pageInfo.title"?: string;
    /**
     * @deprecated Use `"pageInfo.title"`. This key never matched the stored
     * field; `list()` sends it as `"pageInfo.title"`. Removed in 5.0.0.
     */
    "pageinfo.title"?: string;
    createdFrom?: string;
    shortLinkId?: string;
    refId?: string;
    /** @deprecated Use `tags`. */
    tag?: string;
    /** Links carrying every one of these tags (sent comma-joined). */
    tags?: string[];
    /** Links of this campaign (24-hex id). */
    campaignId?: string;
    templateId?: string;
    status?: string;
    isForDeepLink?: boolean;
    /** Only links whose landing page is on (`true`) or off (`false`). */
    isEnableLandingPage?: boolean;
    /**
     * @deprecated Never accepted by the API; ignored by this SDK and removed in 5.0.0.
     */
    isEnableMonetization?: boolean;
    /**
     * Created on or after this day, `YYYY-MM-DD`. Applied only together with
     * `toDate` (and vice versa): the API ignores a lone bound, and this SDK
     * does not check the pair. Matched on the creation date, in whole UTC days
     * (the API rounds `fromDate` to the start of its UTC day).
     */
    fromDate?: string;
    /**
     * Created on or before this day, `YYYY-MM-DD`. Applied only together with
     * `fromDate` (and vice versa); the API rounds `toDate` to the end of its
     * UTC day. `export()` filters on it too.
     */
    toDate?: string;
}
