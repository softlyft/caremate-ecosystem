/** FHIR R4 base the patient app will call. Matches caremate_patient_web's `{server}/fhir/R4`. */
export const SMART_REDIRECT_URI = 'caremate://smart/redirect';

/** CareMate Dev simulator build. Register this as well while testing on the dev app. */
export const SMART_DEV_REDIRECT_URI = 'caremate-dev://smart/redirect';

export const SMART_STANDALONE_SCOPES = 'launch/patient openid fhirUser patient/*.rs';

export function normalizeFhirBaseUrl(value: string): string {
  const trimmed = value.trim();
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error('Enter a valid FHIR base URL.');
  }

  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) {
    throw new Error('Use an https FHIR base URL.');
  }

  const path = url.pathname.replace(/\/+$/, '');
  url.pathname = path.endsWith('/fhir/R4') ? path : `${path}/fhir/R4`;
  url.search = '';
  url.hash = '';
  return url.toString().replace(/\/$/, '');
}
