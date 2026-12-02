# Changelog

## 0.3.0

- Post evaluation no longer returns numeric scores. AI aspects are points to check. Omitted aspects are listed in `missing` and are not filled with 0.
- URL placement and the promotional ratio stay as rule counts, marked `source: "rule"`. An empty calendar has `promoRatio: null`.
- `mos-kit` is `^0.3.0`. The CLI package includes `LICENSE`. The core package is not published.

## 0.2.0

- Account audit without readable local data exits 1 with `E_NO_DATA` and prints no diagnosis. v0.1 still needs a local file; reading it is F-30.
- `ManualDataPlatform` no longer returns an empty bio, empty posts, or zero engagement.
- Calendar analysis no longer includes `cadenceIssues`. An empty list was not a real check.

## 0.1.1

- Published CLI before this change.

## 0.1.0

- Initial core.
