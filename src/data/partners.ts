/** Partner logos supplied with the previous HMIP build. Add a partner here and it appears on the homepage. */
export interface Partner {
  name: string;
  logo: string;
}

export const partners: Partner[] = [
  { name: 'Federal Ministry of Housing and Urban Development', logo: '/images/partners/fmhud.png' },
  { name: 'Federal Housing Authority', logo: '/images/partners/fha.png' },
  { name: 'Federal Mortgage Bank of Nigeria', logo: '/images/partners/fmbn.png' },
  { name: 'Central Bank of Nigeria', logo: '/images/partners/cbn.jpg' },
  { name: 'National Bureau of Statistics', logo: '/images/partners/nbs.jpg' },
  { name: 'National Population Commission', logo: '/images/partners/npopc.jpg' },
  { name: 'National Productivity Centre', logo: '/images/partners/npc-productivity.png' },
  { name: 'Association of Housing Corporations of Nigeria', logo: '/images/partners/ahcn.jpg' },
  { name: 'Real Estate Developers Association of Nigeria', logo: '/images/partners/redan.jpg' },
  { name: 'Mortgage Banking Association of Nigeria', logo: '/images/partners/mban.jpg' },
  { name: 'Housing Development Advocacy Network', logo: '/images/partners/hdan.jpg' },
];
