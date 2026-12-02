/**
 * Public API for @start-x-work/marketing-os-social-core v0.2+
 */
export {
  AIError,
  CliError,
  COMMERCIAL_HINT,
  createProvider,
  FetchError,
  isModelKind,
  type ModelKind,
  render as renderOutput,
} from "@start-x-work/mos-kit";
export {
  type AccountAudit,
  type AccountCheck,
  auditAccount,
} from "./account/audit";
export {
  analyzeCalendar,
  type CalendarAnalysis,
  type PlannedPost,
  PlannedPostSchema,
} from "./calendar/analyze";
export { checkPromoRatio, type PromoRatioCheck } from "./calendar/promo-ratio";
export { BlueskyPlatform } from "./platforms/bluesky";
export { ManualDataPlatform } from "./platforms/manual";
export type {
  AccountSource,
  Engagement,
  Post,
  Profile,
  SocialPlatform,
} from "./platforms/provider";
export { readSocialData, SOCIAL_DATA_SCHEMA } from "./platforms/read-data";
export {
  evaluatePost,
  type PostEval,
  PostEvalSchema,
} from "./post/evaluate";
export {
  checkUrlPlacement,
  type UrlPlacementCheck,
} from "./post/url-placement";
