export interface SampleRequest {
  id: string;
  label: string;
  channel: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: 'ecommerce',
    label: 'E-Commerce Inquiry (Proposal Example)',
    channel: 'Email',
    text: 'Build a modern e-commerce website with payment integration within two weeks.',
  },
  {
    id: 'vague-short',
    label: 'Ultra-Vague Chat DM',
    channel: 'WhatsApp',
    text: 'Hey! Can you build a modern website quickly? Needs to look clean and simple for our customers.',
  },
  {
    id: 'saas-detailed',
    label: 'Startup Founder Brief',
    channel: 'Slack DM',
    text: 'Hi team, we need a scalable web app with user login, an admin dashboard, booking, and email alerts. It should be mobile responsive and user-friendly. Our budget is around $4,500 and we want to launch ASAP with 5 pages for the marketing site.',
  },
];
