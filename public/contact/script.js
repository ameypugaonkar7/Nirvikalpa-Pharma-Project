import { contact } from '../assets/contact.js';

export const content = Object.freeze({
  'contact.eyebrow': 'Contact us',
  'contact.title': "Let's develop something better together.",
  'contact.intro': 'For product enquiries, technical documents and manufacturing questions.',
  'contact.person': 'Vijay Kadam',
  'contact.phones': '+91 89991 44379\n+91 91585 00050',
  'contact.emails': 'info@nirvikalpharmachem.com\nnirvikalpa.info@gmail.com',
  'contact.address': 'B-63, MIDC Paithan\nChhatrapati Sambhajinagar, Maharashtra\nIndia - 421148',
  'contact.privacy': 'We use your details to confirm receipt and respond to your enquiry.'
});

export function render(copy, content) {
  return contact(copy, content);
}
