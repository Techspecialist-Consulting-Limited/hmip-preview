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
    summary: 'What to confirm before you pay any money.',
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
    summary: 'What each check on a listing does and does not tell you.',
    sections: [
      { heading: 'Seller verification', points: ['HMIP has checked the details of the seller or agency. This is not a check on any property they list.'] },
      { heading: 'Property review', points: ['Documents submitted: the seller has uploaded documents. HMIP has not confirmed that they are genuine.', 'Under review: HMIP is examining the property information and documents.', 'Property review completed: HMIP has finished its checks. This does not confirm ownership.'] },
      { heading: 'Registry confirmation', points: ['Shown only when an authorised check with the relevant registry has been recorded.'] },
      { heading: 'Publication approval', points: ['The listing meets HMIP’s rules for publishing. This does not confirm ownership.'] },
    ],
  },
  {
    slug: 'buying-a-home',
    title: 'Buying a home: the steps',
    summary: 'From setting a budget to receiving your documents.',
    sections: [
      { heading: 'Plan', points: ['Work out what you can afford, including a deposit and the costs on top of the price.', 'Decide how you will pay: savings, a home loan or both.'] },
      { heading: 'Find and check', points: ['Compare similar properties in the same area.', 'Visit the property, then check the seller and the title documents before you pay.'] },
      { heading: 'Agree and pay', points: ['Agree the price and terms in writing.', 'Have a lawyer prepare or review the contract and pay only through a traceable bank transfer.'] },
      { heading: 'Complete', points: ['Have the title transferred into your name and keep the original documents safe.', 'Ask the seller for receipts for all payments.'] },
    ],
  },
  {
    slug: 'property-documents',
    title: 'Common property documents',
    summary: 'The documents you may be shown, and what each one is for.',
    sections: [
      { heading: 'Title documents', points: ['Certificate of Occupancy: records the right to occupy land held under a state government.', 'Deed of Assignment: records the sale of a property from one person to another.', 'Governor’s consent: the state government’s permission for a transfer of land.'] },
      { heading: 'Supporting documents', points: ['Survey plan: shows the boundaries and size of the land.', 'Building approval: shows the local authority approved the building plans.', 'Receipts: show what has been paid and to whom.'] },
      { heading: 'Always remember', points: ['A copy of a document does not prove it is genuine. Ask a lawyer to confirm it with the state land registry.', 'HMIP never shows title documents to the public.'] },
    ],
  },
  {
    slug: 'costs-of-buying',
    title: 'Costs besides the price',
    summary: 'What else you may need to pay when you buy.',
    sections: [
      { heading: 'Before you buy', points: ['Legal fees for checking the documents and the contract.', 'A valuation or survey of the property.', 'An agent’s fee, if you use an agent.'] },
      { heading: 'To transfer the title', points: ['Government charges for registering the transfer, which differ by state.', 'Stamp duty and consent fees, where they apply.'] },
      { heading: 'If you take a loan', points: ['Fees charged by the lender, and insurance the lender requires.', 'Your deposit, which you pay from your own money.'] },
      { heading: 'Get the amounts', points: ['Ask your lawyer and your lender for the exact amounts in writing before you agree to buy. They vary by state and by lender.'] },
    ],
  },
  {
    slug: 'apply-for-an-nhf-mortgage',
    title: 'Apply for a National Housing Fund mortgage',
    summary: 'Who qualifies and where to apply.',
    sections: [
      { heading: 'Before you apply', points: ['Pay into the National Housing Fund for six months in a row.', 'The loan can be used to buy, build, improve or renovate your own home.'] },
      { heading: 'The loan', points: ['Up to ₦50 million, at 6% a year, over up to 30 years.', 'The property you buy is the security for the loan.'] },
      { heading: 'Where to apply', points: ['Apply through a mortgage bank that the Federal Mortgage Bank of Nigeria (FMBN) has accredited.', 'FMBN lists the documents it requires on its page. Ask the mortgage bank to confirm the current rate, limit and fees.'] },
    ],
    source: { label: 'Federal Mortgage Bank of Nigeria: NHF mortgage loan', url: 'https://fmbn.gov.ng/products/nhf_mortgage_loan' },
  },
  {
    slug: 'apply-for-an-mreif-mortgage',
    title: 'Apply for an MREIF home loan',
    summary: 'Who can apply and what to prepare.',
    sections: [
      { heading: 'The loan', points: ['MREIF home loans have a rate of 9.75% a year and run for up to 20 years.', 'The deposit starts from 10% of the price.'] },
      { heading: 'Who can apply', points: ['Nigerian citizens who meet the income and credit requirements.', 'The home must be a completed residential property.'] },
      { heading: 'What to prepare', points: ['Identification and a letter confirming your employment.', 'Six months of recent payslips, if you are employed, and a recent utility bill.', 'Your pension (RSA) statement, proof of age and tax details.'] },
      { heading: 'Where to apply', points: ['Apply online on the MREIF website, or through a bank that offers the loan, such as Sterling Bank.'] },
    ],
    source: { label: 'MREIF: home buyers', url: 'https://www.mreif.com.ng/homebuyers' },
  },
];
