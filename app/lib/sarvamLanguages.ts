export const SARVAM_TTS_LANGUAGES = [
  'en-IN',
  'hi-IN',
  'bn-IN',
  'gu-IN',
  'kn-IN',
  'ml-IN',
  'mr-IN',
  'od-IN',
  'pa-IN',
  'ta-IN',
  'te-IN',
] as const;

export type SarvamTtsLanguage = (typeof SARVAM_TTS_LANGUAGES)[number];

export function isSarvamTtsLanguage(value: string): value is SarvamTtsLanguage {
  return SARVAM_TTS_LANGUAGES.some((language) => language === value);
}
