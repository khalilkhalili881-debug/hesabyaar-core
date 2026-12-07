# Step D — company profile

## Delivered
- Administration → Settings → Company now edits the active company's name, legal name, business type, email, telephone, address, country, tax identification, website and registration number.
- Existing base currency and fiscal-year start are displayed read-only. No certified balances, posting functions, periods or account structures were changed.
- The same company-detail fields are reused by onboarding and profile editing.
- PNG/JPEG/WebP logo uploads (maximum 2 MB) are normalized to proportionate PNGs, stored privately and downloaded with company-member access. Only existing company owners/admins can update the profile or upload/remove logos.
- Company identity overrides legacy device-only report-designer identity. The designer retains paper, typography, colors, signatures and layout settings; identity edits lead to the company profile.
- Header, trade-document screens, branded report shell, PDF, print, Excel and Word exports consume the active company's identity. Legacy exports use the existing shared pipeline. Saved trade documents have export/print controls using server-read items/totals rather than unsaved editor values.
- Downloaded company logos are cached with the existing viewed-data cache for previously opened offline views. Profile editing/upload requires internet; it is not silently queued as a financial entry.

## Verification
- 12 focused tests passed: existing company setup plus profile persistence, unchanged accounting configuration, explicit logo removal, rejection/offline handling, file validation and identity isolation.
- A separate signed-in test account created a test company, edited website/registration number and uploaded a logo. Reload confirmed both fields and the rendered header logo.
- The existing chart-of-accounts PDF control downloaded a PDF. Inspection confirmed the company name and an embedded logo image.
- No runtime exceptions in the successful signed-in workflow. Latest preview compilation was clean.
- Test companies and their generated accounting rows were removed through authenticated app APIs. No financial documents were posted.
- During verification, a premature setup redirect caused by a cached empty membership list was corrected: setup is not triggered while membership refresh is still running.
- Corrected a storage policy's ambiguous file-name reference using the fully qualified object path.

## Boundaries / next steps
- Real iPhone behavior and physical printing were not tested.
- This step connects company identity; it does not certify every report calculation or every language's PDF typography. That remains step F, after step E.
- Step E (complete interface translation/native-language review) and step F (report reconciliation/layout review) remain open; stopped at the completed D boundary to conserve credits.
- Previous step C activation limitations remain unchanged: SMS delivery provider and real-device Google sign-in verification.