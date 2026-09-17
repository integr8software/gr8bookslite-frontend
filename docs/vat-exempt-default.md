# VAT Exempt Default

VAT Exempt frontend tax options must display without a percentage.

The dropdown formatters first honor the backend `taxExempt` flag when it is available. For frontend-only safety, VAT rows with the description `VAT Exempt` are also treated as exempt so they render as `VAT Exempt`, not `VAT Exempt (0%)`.

Zero-rated VAT remains separate and may still display `0%`.
