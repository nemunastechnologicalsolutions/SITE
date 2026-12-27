import { serviceGroups } from './quote.js';

export const inquiryGroups = [
  serviceGroups[0],
  { label: serviceGroups[1].label, options: [
    { slug: 'photography', name: 'Photography' },
    { slug: 'videography', name: 'Videography' },
    ...serviceGroups[1].options,
  ] },
  { label: 'Other projects', options: [
    { slug: 'combined', name: 'Combined technology and media project' },
    { slug: 'other', name: 'Other inquiry' },
  ] },
];
export const inquiryServices = new Map(inquiryGroups.flatMap(({ label, options }) =>
  options.map(({ slug, name }) => [slug, { name, category: label }]),
));
// Joined from /business-os/, not offered on the contact form.
export const earlyAccess = 'business-os';
inquiryServices.set(earlyAccess, { name: 'Business OS early access', category: 'Business OS early access' });
export const technology = inquiryGroups[0].options.map(({ slug }) => slug).concat('combined');
export const production = inquiryGroups[1].options.map(({ slug }) => slug).concat('combined');
export const inquiryBudgets = ['Under $500', '$500–$1,500', '$1,500–$5,000', '$5,000–$10,000', '$10,000+', 'Not yet determined'];
export const contactMethods = ['Email', 'Phone'];

const serviceAliases = new Map([
  ['website', 'website-development'], ['automation', 'business-automation'],
  ['software', 'software-development'], ['infrastructure', 'it-solutions'],
  ['property-media', 'property-photography'], ['commercial', 'commercial-video'],
]);
export function requestedService(value) {
  const slug = serviceAliases.get(value) ?? value;
  return inquiryServices.has(slug) ? slug : '';
}
