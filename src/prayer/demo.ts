/**
 * DEMONSTRATION DATA ONLY. These requests are fictional examples written for FaithScroll to show how the
 * Prayer Wall will look. They are not from real people and must never be presented as community activity.
 */
export interface DemoRequest {
  id: string;
  category: string;
  body: string;
  status: 'open' | 'answered';
  answerNote?: string;
}

export const DEMO_PRAYER_REQUESTS: DemoRequest[] = [
  { id: 'demo-1', category: 'Healing', body: 'Please pray for strength and recovery for a family member after surgery.', status: 'open' },
  { id: 'demo-2', category: 'Guidance', body: 'I am deciding about a new job and want to hear God’s wisdom before I choose.', status: 'open' },
  { id: 'demo-3', category: 'Family', body: 'Pray for peace in our home and for patience with each other this season.', status: 'open' },
  { id: 'demo-4', category: 'Grief', body: 'My heart is heavy after losing a friend. Pray for comfort for those who are grieving.', status: 'open' },
  { id: 'demo-5', category: 'Gratitude', body: 'Thank you for praying: the job interview went well and I have received an offer.', status: 'answered', answerNote: 'Offer received; thankful for provision.' },
  { id: 'demo-6', category: 'Peace', body: 'Pray for calm for anyone facing anxiety tonight, and for sleep.', status: 'open' },
];

export const DEMO_LABEL = 'Demonstration data';
export const DEMO_EXPLANATION =
  'These sample requests are fictional and exist only to preview the Prayer Wall. The shared community wall is not live. Nothing here comes from real people, and nothing you write here leaves this device.';
