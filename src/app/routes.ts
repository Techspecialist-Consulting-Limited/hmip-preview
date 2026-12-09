/** Primary navigation, organised around what people come to do. */
import type { IconName } from '../ui/icons';

/** `note` and `icon` are shown in the desktop dropdowns only. */
export interface NavLink { label: string; href: string; note?: string; icon?: IconName }
export type NavItem = NavLink | { label: string; items: NavLink[]; match: string[] };

export const primaryNav: NavItem[] = [
  { label: 'Find a property', href: '/homes' },
  {
    label: 'Housing data',
    match: ['/market'],
    items: [
      { label: 'Housing market overview', href: '/market', note: 'Key figures on housing need, ownership and services.', icon: 'chart' },
      { label: 'Explore housing data', href: '/market/data', note: 'Compare areas and years, and download the figures.', icon: 'search' },
      { label: 'Compare property prices', href: '/market/prices', note: 'Asking prices of properties listed on HMIP.', icon: 'home' },
      { label: 'Data Bank', href: '/market/data-bank', note: 'Search and download housing datasets.', icon: 'bank' },
    ],
  },
  {
    label: 'Home loans',
    match: ['/finance'],
    items: [
      { label: 'Affordability calculator', href: '/finance#afford', note: 'Find out what you can afford to spend on a home.', icon: 'wallet' },
      { label: 'Monthly repayment calculator', href: '/finance#repayment', note: 'See what a loan on a home costs each month.', icon: 'calculator' },
      { label: 'Compare home loans', href: '/finance#loans', note: 'Compare interest, loan size and deposit.', icon: 'bank' },
      { label: 'Find mortgage lenders', href: '/directory?category=Mortgage+lenders', note: 'Banks and lenders that offer home loans.', icon: 'building' },
    ],
  },
  {
    label: 'Resources',
    match: ['/resources', '/directory', '/about'],
    items: [
      { label: 'Housing guides', href: '/resources#guides', note: 'Steps and checks for buying a home.', icon: 'book' },
      { label: 'Research and publications', href: '/resources#reports', note: 'HMIP reports and outside publications.', icon: 'chart' },
      { label: 'Housing directory', href: '/directory', note: 'Lenders, regulators, developers and agencies.', icon: 'search' },
      { label: 'About HMIP', href: '/about', note: 'What HMIP is, who runs it and its sources.', icon: 'shield' },
    ],
  },
];

export const isGroup = (item: NavItem): item is Extract<NavItem, { items: NavLink[] }> => 'items' in item;
