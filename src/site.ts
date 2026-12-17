// Studio-wide settings. Fill the empty values when Dayana confirms them;
// every part of the site reads from here.
export const SITE = {
  name: 'Studio 35',
  owner: 'Dayana Hamad',
  // WhatsApp number in international form, digits only, e.g. '9715XXXXXXXX'. Empty opens WhatsApp's own contact picker.
  whatsapp: '',
  // Full Instagram profile link, e.g. 'https://www.instagram.com/<handle>/'. Empty hides the follow link.
  instagram: '',
  email: '',
  offices: [
    { city: { en: 'Dubai', ar: 'دبي' }, country: { en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' }, ll: [25.2048, 55.2708] as [number, number] },
    { city: { en: 'Beirut', ar: 'بيروت' }, country: { en: 'Lebanon', ar: 'لبنان' }, ll: [33.8938, 35.5018] as [number, number] },
  ],
  // Small "sample" chips on figures and places that still need Dayana's real values.
  showSampleTags: true,
}

export const waLink = (text: string) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`
