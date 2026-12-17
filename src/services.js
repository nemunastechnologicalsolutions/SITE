export const mediaServices = [
  { slug: 'property-photography', name: 'Property & Architectural Photography', summary: 'Exterior, architectural, and apartment interior photography for property listings and marketing.' },
  { slug: 'product-photography', name: 'Product Photography', summary: 'Studio-style photography for product catalogs, e-commerce listings, and campaigns.' },
  { slug: 'portrait-photography', name: 'Portrait Photography', summary: 'Portraits for business profiles, editorial use, and artist materials.' },
  { slug: 'commercial-video', name: 'Commercial Video & Promotional Production', summary: 'Professional videography, launch films, and short promotional edits planned around your audience and channels.' },
  { slug: 'event-coverage', name: 'Event Photography & Videography', summary: 'Photo and video coverage scoped around the schedule, key moments, and delivery needs.' },
  { slug: 'music-production-media', name: 'Music & Entertainment Production', summary: 'Visual production for artists, performances, and entertainment releases.' },
  { slug: 'creative-direction', name: 'Creative Direction', summary: 'Concept development, shot planning, visual references, and delivery specifications.' },
];

export const services = [
  {
    slug: 'website-development', seoTitle: 'Website Development in Shreveport & Louisiana', seoDescription: 'Responsive small-business websites with clear content, inquiry forms, and room to grow, built for businesses in Shreveport, Bossier City, and across Louisiana.', name: 'Website Development', price: 'From $499',
    summary: 'Responsive business websites with clear content, inquiry forms, and room to grow.',
    description: 'Website development for small businesses in Shreveport, Bossier City, and across Louisiana.',
  },
  {
    slug: 'ai-receptionists', seoTitle: 'AI Receptionists for Small Businesses', seoDescription: 'AI phone answering for Louisiana small businesses, set up around your hours, common questions, appointment scheduling, and human escalation rules.', name: 'AI Receptionists', price: 'From $299 setup + $149/month',
    summary: 'Automated phone answering configured around your business hours, questions, and escalation rules.',
    description: 'Set up AI phone answering around the way your team handles calls.',
    features: ['Automated telephone answering', 'Business-specific knowledge and frequently asked questions', 'Appointment scheduling', 'Call summaries', 'Human escalation', 'Ongoing configuration and management'],
    note: 'Capabilities depend on the selected provider and integrations. Your quote will specify included usage, how it is measured, and overage fees before service can be purchased.',
  },
  {
    slug: 'it-solutions', seoTitle: 'IT Solutions for Louisiana Small Businesses', name: 'IT Solutions', price: 'By quotation',
    summary: 'Help setting up workstations, small-business networks, and the systems your team uses every day.',
    description: 'Small-business IT solutions in Louisiana, from workstation setup to technology consulting.',
    features: ['Computer and workstation installation', 'Small-business network configuration', 'Technical troubleshooting', 'Technology consulting', 'Hardware and software integration', 'Contractor-coordinated on-site services, subject to location, scope, and verified contractor availability'],
  },
  {
    slug: 'business-automation', seoTitle: 'Business Automation & Workflow Tools', seoDescription: 'Business automation for Louisiana small businesses: connect the tools you already use for customer intake, scheduling, and day-to-day admin work.', name: 'Business Automation', price: 'By quotation',
    summary: 'Connect the tools your team already uses and reduce repetitive administrative work.',
    description: 'Business automation for customer intake, scheduling, and day-to-day workflows.',
    features: ['Workflow automation', 'Appointment management', 'Customer intake systems', 'Administrative automation', 'AI integration', 'Custom software solutions'],
  },
  {
    slug: 'website-restoration', seoTitle: 'Website Restoration & Rebuilds', seoDescription: 'Recover, migrate, or rebuild a neglected or broken business website after a failed migration, platform change, or loss of access to content.', name: 'Website Restoration & Redevelopment', price: 'By quotation',
    summary: 'Recover, migrate, or rebuild a neglected or unreliable website.',
    description: 'Restore a business website after a failed migration, platform change, or loss of access to existing content.',
    features: ['Review ownership, backups, and available assets', 'Recover and migrate accessible content', 'Rebuild affected pages and test forms, redirects, and mobile layouts'],
    note: 'Recovery depends on available backups, account access, and what can be verified during an initial assessment.',
  },
  {
    slug: 'software-development', seoTitle: 'Custom Software & Web Apps', seoDescription: 'Custom software and web applications scoped around your business workflows, from internal dashboards to customer-facing tools, for Louisiana teams.', name: 'Custom Software & Web Applications', price: 'By quotation',
    summary: 'Build tools around your operations, from internal dashboards to customer-facing web applications.',
    description: 'Scope and build custom software and web applications around your business workflows.',
    features: ['Requirements and workflow design', 'Internal dashboards and customer-facing tools', 'API and data integration', 'Testing, deployment, and handoff'],
  },
  {
    slug: 'ai-solutions', seoTitle: 'AI Solutions for Business Operations', seoDescription: 'Evaluate and implement AI-assisted tools for business operations, knowledge retrieval, and inquiry handling, with clear review and fallback paths.', name: 'Artificial Intelligence Solutions', price: 'By quotation',
    summary: 'Apply AI to a defined business task with clear review and escalation paths.',
    description: 'Evaluate and implement AI-assisted tools for business operations, knowledge retrieval, and inquiry handling.',
    features: ['Assess workflow and data suitability', 'Integrate assistants with approved business tools', 'Define quality checks, review, and fallback handling'],
  },
  {
    slug: 'creative-services', name: 'WEARESANE Production & Media', price: 'By quotation',
    summary: 'Commercial photography, videography, and creative direction from Nemunas.',
    description: 'WEARESANE Production & Media offers commercial photography, professional videography, and creative direction through Nemunas Technological Solutions.',
  },
];

export const websitePlans = [
  { name: 'Essential', price: '$499', maintenance: '$49/month', features: ['Single-page business website', 'Responsive mobile design', 'Contact form', 'Basic SEO', 'Domain and hosting configuration', 'One revision round'] },
  { name: 'Professional', price: '$799', maintenance: '$79/month', features: ['Up to five pages', 'Customized business design', 'Responsive mobile design', 'Appointment booking integration', 'Analytics integration', 'Contact and inquiry forms', 'Basic SEO', 'Two revision rounds'] },
  { name: 'Business', price: 'From $1,499', maintenance: 'from $149/month', features: ['Advanced website development', 'Custom integrations', 'Business process automation', 'Advanced functionality', 'Individually defined project scope'] },
];

// Monthly plans. Each tier includes everything in the tier before it.
export const monthlyPlans = [
  { name: 'Launch', price: '$297', service: 'website-development', summary: 'A professional website that answers customers when you can’t.', features: ['Managed business website, hosted and maintained', 'Website chat widget that texts each message to your phone', 'Missed-call text-back: callers you miss get an automatic text', 'Ongoing updates and support'] },
  { name: 'Local', price: '$497', service: 'website-development', includes: 'Launch', summary: 'Get found by nearby customers searching on Google.', features: ['Local SEO for your website', 'Google Business Profile setup and management', 'Google Maps visibility work'] },
  { name: 'Growth', price: '$997', service: 'website-development', includes: 'Local', summary: 'Put paid search to work alongside your local presence.', features: ['Google Ads campaign setup and management', 'Ongoing ad optimization', 'Ad spend billed separately'] },
];
