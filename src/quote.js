import { services } from './services.js';

export const serviceOptions = [...services.map(({ slug, name }) => [slug, name]), ['other', 'Other / unsure']];
export const budgets = ['Under $500', '$500–$999', '$1,000–$2,499', '$2,500–$4,999', '$5,000+', 'Need guidance'];
export const planOptions = ['essential', 'professional', 'business'];
export const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export const fieldLabels = {
  name: 'Full name', business: 'Business name', email: 'Email address', phone: 'Telephone number',
  service: 'Service requested', budget: 'Estimated budget', date: 'Desired completion date',
  description: 'Project description', privacy: 'Privacy acknowledgment',
};
