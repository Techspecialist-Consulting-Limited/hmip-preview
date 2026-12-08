export interface Guide {
  slug: string;
  title: string;
  summary: string;
  sections: { heading: string; points: string[] }[];
  source?: { label: string; url: string };
}

export const guides: Guide[] = [
  {
    slug: 'check-before-you-pay',
    title: 'Check a property before you pay',
    summary: 'What to confirm before any money changes hands.',
    sections: [
      { heading: 'The seller', points: ['Meet the seller or agent and ask for proof of who they are.', 'Ask an agent for written authority from the owner.'] },
      { heading: 'The title', points: ['Ask for the title documents, such as a Certificate of Occupancy.', 'Have a lawyer search the state land registry. A copy of a document does not prove it is genuine.'] },
      { heading: 'The property', points: ['Visit in person and confirm the boundaries.', 'Have a builder or surveyor inspect the structure.', 'Ask neighbours about disputes, flooding and planned demolitions.'] },
      { heading: 'The payment', points: ['Pay by bank transfer to the owner named in the documents.', 'Get a signed receipt and a written agreement before you pay.'] },
    ],
  },
  {
    slug: 'what-property-checks-mean',
    title: 'What HMIP’s checks mean',
    summary: 'Four separate things a listing can tell you.',
    sections: [
      { heading: 'Seller verification', points: ['HMIP has checked the seller’s or agency’s details. It says nothing about any property they list.'] },
      { heading: 'Property review', points: ['Documents submitted: the seller has uploaded documents, which may not be genuine.', 'Under review: HMIP is examining them.', 'Administrative review completed: HMIP’s checks are done. This does not confirm ownership.'] },
      { heading: 'Registry confirmation', points: ['Shown only when an authorised check with the relevant registry has been recorded.'] },
      { heading: 'Publication approval', points: ['The listing meets HMIP’s rules for publishing. It is not a statement about the title.'] },
    ],
  },
  {
    slug: 'apply-for-an-nhf-mortgage',
    title: 'Apply for a National Housing Fund mortgage',
    summary: 'Who qualifies and where to apply.',
    sections: [
      { heading: 'Before you apply', points: ['Contribute to the National Housing Fund continuously for at least six months.', 'Have a steady income. Repayments are generally limited to a third of it.'] },
      { heading: 'The property', points: ['It needs an acceptable title.', 'The loan is generally no more than 90% of its cost or value, so plan for the rest.'] },
      { heading: 'Where to apply', points: ['Apply through a mortgage bank accredited by the Federal Mortgage Bank of Nigeria.', 'Ask it to confirm the current rate, limit and fees.'] },
    ],
    source: { label: 'TVC News, 18 August 2026', url: 'https://www.tvcnews.tv/how-to-get-mortgage-loan-of-up-to-%E2%82%A650m-from-fmbn-at-6-interest/' },
  },
];
