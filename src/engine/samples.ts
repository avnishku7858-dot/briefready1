import type { SampleRequest } from '../types';

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: 'prompt-example',
    label: 'Quick website request',
    channel: 'Chat',
    tagline: 'Exact example from the brief problem statement',
    text: 'Build a modern website quickly',
  },
  {
    id: 'slack-redesign',
    label: 'Slack redesign DM',
    channel: 'Slack',
    tagline: 'Casual chat mixing vague terms & open lists',
    text: `Hey! Can we revamp our landing page ASAP? It needs to look super clean and modern, maybe a few pages like Home, Pricing, and About etc. Needs to be mobile-friendly and SEO-friendly. Keep it affordable and simple — we're launching next week so let me know!`,
  },
  {
    id: 'saas-email',
    label: 'Clinic booking email',
    channel: 'Email',
    tagline: 'Partial scope with budget & tech, missing ownership',
    text: `Hi team,

We need a 5-page website for our dental clinic (Home, Services, Dentists, About, and Contact) built in Webflow. It should include an online booking form, a contact form, and Google Analytics tracking.

Our budget is $3,500 and we'd like to go live by June 15, 2026. Please make it look modern and user-friendly. We still need to figure out who will write the copy and provide photos.

Thanks,
Maya`,
  },
  {
    id: 'well-scoped',
    label: 'Well-scoped request',
    channel: 'Doc',
    tagline: 'High-clarity brief with clear dates, owner & DoD',
    text: `Project: Marketing site rebuild for Northstar Payroll (targeting HR leads at 20–200 person companies).

Deliverables: 4 pages (Home, Features, Pricing, Contact) designed in Figma and built in Next.js.
Features: HubSpot contact form, interactive pricing toggle, and blog powered by Markdown CMS.
Content & assets: We will provide all final copy, brand guidelines, and product screenshots by May 5, 2026.
Timeline: Kickoff May 6, 2026. First staging preview May 20, 2026. Launch by June 1, 2026.
Budget & constraints: Fixed budget of $8,000. Must deploy to our Vercel account and meet WCAG AA accessibility contrast.
Roles & ownership: Daniel (Head of Marketing) is the single approver with 48-hour feedback turnaround. We own the domain and hosting.
Definition of done: Live on northstarpayroll.io, passes Lighthouse 90+ on desktop and mobile, tested on Chrome and Safari, and includes 2 rounds of revisions plus 14 days of post-launch bug fixes.`,
  },
];
