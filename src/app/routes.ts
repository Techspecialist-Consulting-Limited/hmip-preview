/** Primary navigation, organised around what people come to do. */
export interface NavLink { label: string; href: string }
export type NavItem = NavLink | { label: string; items: NavLink[]; match: string[] };

export const primaryNav: NavItem[] = [
  { label: 'Find a property', href: '/homes' },
  {
    label: 'Housing data',
    match: ['/market'],
    items: [
      { label: 'Housing market overview', href: '/market' },
      { label: 'Explore housing data', href: '/market/data' },
      { label: 'Compare property prices', href: '/market/prices' },
      { label: 'Data Bank', href: '/market/data-bank' },
    ],
  },
  {
    label: 'Home loans',
    match: ['/finance'],
    items: [
      { label: 'Affordability calculator', href: '/finance#afford' },
      { label: 'Monthly repayment calculator', href: '/finance#repayment' },
      { label: 'Compare home loans', href: '/finance#loans' },
      { label: 'Find mortgage lenders', href: '/directory?category=Mortgage+lenders' },
    ],
  },
  {
    label: 'Resources',
    match: ['/resources', '/directory', '/about'],
    items: [
      { label: 'Housing guides', href: '/resources#guides' },
      { label: 'Research and publications', href: '/resources#reports' },
      { label: 'Housing directory', href: '/directory' },
      { label: 'About HMIP', href: '/about' },
    ],
  },
];

export const isGroup = (item: NavItem): item is Extract<NavItem, { items: NavLink[] }> => 'items' in item;
