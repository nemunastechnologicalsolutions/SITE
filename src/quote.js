import { mediaServices, monthlyPlans, services } from './services.js';

export const serviceGroups = [
  { label: 'NTS Technology Solutions', options: services.filter(service => service.slug !== 'creative-services') },
  { label: 'WEARESANE Production & Media', options: [...services.filter(service => service.slug === 'creative-services'), ...mediaServices] },
];
export const serviceOptions = [
  ...serviceGroups.flatMap(group => group.options.map(({ slug, name }) => [slug, name])),
  ['other', 'Other / not sure'],
];
export const budgets = ['Under $500', '$500–$999', '$1,000–$2,499', '$2,500–$4,999', '$5,000+', 'Need guidance'];
export const timelines = ['As soon as possible', 'Within 1 month', 'Within 1–3 months', 'In 3+ months', 'Flexible / still planning'];
export const planOptions = monthlyPlans.map(({ name }) => name.toLowerCase());
export const coverages = ['After hours', 'When the team is busy', 'Both'];
export const assistantTasks = ['Answer common questions', 'Take messages', 'Route calls'];
export const zipPattern = '[0-9]{5}(-[0-9]{4})?';
export const validZip = new RegExp('^' + zipPattern + '$');
export const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export const fieldLabels = {
  name: 'Full name', business: 'Business name', email: 'Email address', phone: 'Telephone number',
  service: 'Service requested', budget: 'Estimated budget', date: 'Desired completion date', timeline: 'Project timeline',
  method: 'Preferred contact method', 'website-url': 'Existing website', deliverables: 'Media or formats needed', location: 'Shoot location', plan: 'Website package', zip: 'Installation ZIP code', coverage: 'Call coverage',
  tasks: 'Receptionist tasks', other: 'Other service or need',
  description: 'Project description', message: 'Project description', privacy: 'Privacy acknowledgment',
};
