import type { Clause, ContractReview } from '@/lib/utils/types'

export const SEED_CONTRACT_TEXT = `
CONTRACT OF SALE — VENDOR STATEMENT
Property: 4 Example Lane, Marrickville NSW 2204
Lot 12 in Deposited Plan 00001 — Certificate of Title Vol 0000 Fol 001
Vendor: Example Vendor
Vendor Solicitors: Example Legal, 1 Sample Plaza
Date Prepared: 15 March 2026

──────────────────────────────────────────
PART A — TITLE AND INTERESTS
──────────────────────────────────────────

CLAUSE 1 — TITLE
The property is registered Torrens Title. Certificate of Title Vol 0000 Fol 001.
No mortgages, caveats, writs, or other encumbrances appear on title except as
disclosed herein. The vendor warrants good title, free from undisclosed interests.

CLAUSE 2 — DRAINAGE EASEMENT
An easement for stormwater drainage (width: 2.4 metres) is registered in favour
of the Council along the eastern rear boundary as shown in Deposited Plan 00001.
The easement area is 18.7 sqm. No structures may be erected within the easement
without Council consent. The current building footprint does not encroach on the
easement area.

CLAUSE 3 — OUTGOINGS
Council rates: $2,480 per annum (Canterbury-Bankstown City Council, 2025–26)
Water & sewerage: $920 per annum (Sydney Water)
Emergency services levy: $214 per annum
Total annual outgoings: $3,614

CLAUSE 4 — ZONING
The property is zoned R3 Medium Density Residential under the
Canterbury-Bankstown Local Environmental Plan 2023.
Floor space ratio: 0.6:1. Height limit: 9.5 metres.
The Council has identified the precinct as a "medium-term densification corridor"
in its draft 2025 Housing Strategy. Purchasers are advised to make independent
enquiries with Council regarding any proposed rezoning or development in the
immediate locality.

──────────────────────────────────────────
PART B — STRATA INFORMATION
──────────────────────────────────────────

CLAUSE 5 — STRATA PLAN & LEVIES
Strata Plan No. SP 000001. The property is Lot 6 in the strata plan.
Lot entitlement: 87 of 890 total unit entitlements.
Current levies:
  Administration Fund: $1,340 per quarter ($5,360 per annum)
  Capital Works Fund: $720 per quarter ($2,880 per annum)
  Total levies: $2,060 per quarter ($8,240 per annum)

Note: Comparable 2-bedroom strata properties in Marrickville average $6,100–$6,800
per annum in levies. These levies are above average for the area.

CLAUSE 6 — CAPITAL WORKS FUND & PENDING SPECIAL LEVY
Current Capital Works Fund balance at date of statement: $14,200.
A quantity surveyor's report commissioned by the Owners Corporation in January 2026
identified $82,000 in required remediation works, comprising:
  - Roof membrane replacement: $54,000
  - Common area balcony waterproofing: $18,000
  - Fire safety upgrade (FRL compliance): $10,000

The Owners Corporation has not yet voted to raise a special levy. The matter is
listed as agenda item 3 at the Annual General Meeting scheduled for 22 April 2026.
At current fund balance, the shortfall is approximately $67,800. The purchaser's
estimated share of any special levy (based on lot entitlement of 87/890) would be
approximately $6,640.

CLAUSE 7 — STRATA INSPECTION REPORT
No strata inspection report is provided by the vendor. Purchasers are encouraged
to obtain an independent strata inspection report prior to exchange.

──────────────────────────────────────────
PART C — BUILDING & STRUCTURAL
──────────────────────────────────────────

CLAUSE 8 — BUILDING & PEST INSPECTION
The vendor does not provide a pre-purchase building and pest inspection report.
The property is sold subject to the purchaser satisfying themselves regarding the
structural condition, defects (latent or patent), and pest infestation (including
termite activity). The vendor makes no representation or warranty regarding the
building condition.

──────────────────────────────────────────
PART D — SPECIAL CONDITIONS
──────────────────────────────────────────

SPECIAL CONDITION 9 — GOODS AND SERVICES TAX (GST)
The vendor confirms the margin scheme applies to this transaction pursuant to
Division 75 of the A New Tax System (Goods and Services Tax) Act 1999.
No additional GST is payable by the purchaser beyond the stated purchase price.
The purchase price is inclusive of any GST liability.

SPECIAL CONDITION 10 — SETTLEMENT
Settlement shall occur 42 days from the date of exchange of contracts, unless
otherwise agreed in writing by both parties. Time is of the essence.

SPECIAL CONDITION 11 — COOLING OFF WAIVER (SECTION 66W)
The vendor requires the purchaser to provide a certificate pursuant to Section 66W
of the Conveyancing Act 1919 (NSW) — commonly known as a "66W Certificate" —
signed by the purchaser's solicitor, within 2 business days of exchange of
contracts. This certificate waives the purchaser's 5-business-day cooling-off
right. If the 66W Certificate is not provided within the specified period, the
vendor may rescind the contract and retain 0.25% of the purchase price
($3,750 on a $1,500,000 purchase) as liquidated damages.

SPECIAL CONDITION 12 — UNCONDITIONAL PURCHASE / NO FINANCE CONDITION
This contract is entered into on an unconditional basis. No finance condition,
building and pest inspection condition, strata report condition, or any other
condition precedent is included. By signing this contract, the purchaser warrants
that they have obtained all necessary finance approvals, conducted all inspections
they require, and are satisfied to proceed to unconditional exchange. In the event
the purchaser fails to complete settlement, the vendor may forfeit the full deposit
and pursue the purchaser for any further loss.

SPECIAL CONDITION 13 — SOLD AS IS / NO FIXTURE WARRANTIES
The property is sold in its current condition as at the date of exchange.
The vendor provides no warranty, representation, or guarantee in relation to the
condition, age, or functionality of any fixtures, fittings, built-in appliances,
or systems included in the sale (including but not limited to: air conditioning
units, dishwasher, hot water system, garage door mechanism, pool equipment if any).
The purchaser accepts the property with all defects, faults, and imperfections,
whether known or unknown to the vendor at the date of this contract.

──────────────────────────────────────────
END OF VENDOR STATEMENT
──────────────────────────────────────────
Prepared by Example Legal on behalf of the vendor.
This document does not constitute legal advice.
`

export const SEED_CLAUSES: Clause[] = [
  {
    id: 'c-01',
    heading: 'Title — Torrens Title, Clean',
    text: 'Registered Torrens Title. No mortgages, caveats, writs, or undisclosed encumbrances on title.',
    risk: 'low',
    rationale:
      'Clean Torrens title is the ideal outcome for buyers. No hidden interests or debts attached to the property. This clause is standard and poses no risk.',
  },
  {
    id: 'c-02',
    heading: 'Settlement — 42 Days',
    text: 'Settlement occurs 42 days from exchange. Time is of the essence.',
    risk: 'low',
    rationale:
      '42 days is the standard NSW settlement period and is favourable for buyers. It gives adequate time to arrange finance drawdown, book removalists, and complete a pre-settlement inspection. The "time is of the essence" wording is standard.',
  },
  {
    id: 'c-03',
    heading: 'GST — Margin Scheme, No Extra Liability',
    text: 'The margin scheme applies. No additional GST is payable beyond the stated purchase price.',
    risk: 'low',
    rationale:
      'The margin scheme means there is no hidden GST cost on top of the purchase price. This is the favourable outcome for buyers — the GST treatment is already factored in. No action required.',
  },
  {
    id: 'c-04',
    heading: 'Outgoings — Within Normal Range',
    text: 'Council rates $2,480/yr, water $920/yr, emergency services levy $214/yr. Total: $3,614/yr.',
    risk: 'low',
    rationale:
      'These outgoings are within the typical range for Marrickville. Budget approximately $300/month in council and water rates on top of mortgage repayments. No unusual levies or charges are disclosed in this section.',
  },
  {
    id: 'c-05',
    heading: 'Drainage Easement — Rear Boundary',
    text: 'A 2.4m drainage easement along the eastern rear boundary. Structures cannot be built within the easement without Council consent.',
    risk: 'medium',
    rationale:
      "While the easement doesn't affect the existing building, it restricts future development on the rear 2.4m. Any extension, garage, or outbuilding close to the rear boundary would likely require Council approval and could be refused. Get a copy of the deposited plan to understand exactly where the easement falls before exchange.",
  },
  {
    id: 'c-06',
    heading: 'Zoning — R3 Medium Density',
    text: 'R3 Medium Density Residential. Council has identified the precinct as a "medium-term densification corridor" in the draft 2025 Housing Strategy.',
    risk: 'medium',
    rationale:
      'R3 zoning permits medium-density apartment blocks on neighbouring lots. The "densification corridor" language in the draft Housing Strategy signals that Council is likely to support higher-density developments nearby. This may affect outlook, parking, and amenity over time. Ask your conveyancer to check for any development applications (DAs) on adjacent properties before exchange.',
  },
  {
    id: 'c-07',
    heading: 'Strata Levies — Above Suburb Average',
    text: 'Total levies: $2,060/quarter ($8,240/yr). Suburb average for comparable properties: $6,100–$6,800/yr.',
    risk: 'medium',
    rationale:
      'These levies are 20–35% above the Marrickville average for comparable strata properties. At $8,240/year, levies add approximately $687/month to your holding costs. This is likely explained by the underfunded Capital Works Fund (see the special levy clause). Factor the higher levies — and potential special levy — into your overall budget.',
  },
  {
    id: 'c-08',
    heading: 'No Strata Inspection Report Provided',
    text: 'No strata inspection report is provided by the vendor. Purchasers are encouraged to obtain an independent report.',
    risk: 'medium',
    rationale:
      "The vendor's decision not to provide a strata report is a yellow flag. Combined with the underfunded Capital Works Fund, it's essential you commission an independent strata inspection report before exchange. A good strata report will give you: full financials, AGM minutes (last 2 years), any outstanding defect claims, and the quantity surveyor's full report on the roof repairs.",
  },
  {
    id: 'c-09',
    heading: 'Capital Works Fund — Severe Shortfall & Special Levy Expected',
    text: 'Fund balance: $14,200. QS report recommends $82,000 in remediation (roof, balconies, fire safety). Special levy expected at April 2026 AGM. Buyer\'s estimated share: ~$6,640.',
    risk: 'high',
    rationale:
      'This is the highest financial risk in this contract. The Capital Works Fund is $67,800 short of the required repairs. A special levy is effectively certain once the AGM votes on it. Based on your lot entitlement, your share is approximately $6,640 — payable likely within 30–90 days of the AGM resolution. If you exchange before the April 2026 AGM, you inherit this liability. Negotiate a price reduction or a vendor contribution to cover the expected special levy.',
  },
  {
    id: 'c-10',
    heading: 'No Building & Pest Report — No Vendor Warranties',
    text: 'No B&P report provided. Property sold subject to purchaser\'s own enquiries. Vendor makes no warranty on structural condition or pest infestation.',
    risk: 'high',
    rationale:
      'Purchasing without a vendor B&P report is a significant risk. The absence means the vendor is not disclosing structural defects or pest activity in writing. You must commission your own independent building and pest inspection by a licensed inspector before exchange. Pay particular attention to: roof structure (given the Capital Works Fund shortfall), any signs of termite activity or water damage, and the condition of balconies flagged in the QS report.',
  },
  {
    id: 'c-11',
    heading: 'Special Condition 11 — Cooling Off Waiver Required (66W)',
    text: 'The vendor requires a 66W Certificate (cooling-off waiver) within 2 business days of exchange. Non-provision allows vendor to rescind and retain 0.25% ($3,750 on $1.5M).',
    risk: 'high',
    rationale:
      "Waiving your 5-business-day cooling-off right removes your ability to withdraw from the contract without penalty once you've exchanged. After signing the 66W, you are bound to complete the purchase — if your finance falls through or you discover a major defect, you forfeit your deposit. Only sign a 66W when: (1) your solicitor has reviewed the full contract, (2) your B&P and strata inspections are complete, and (3) you have unconditional finance approval in writing. The 2-business-day deadline is tight — start these processes before you make an offer.",
  },
  {
    id: 'c-12',
    heading: 'Special Condition 12 — Unconditional Purchase, No Finance Protection',
    text: 'Contract is unconditional. No finance condition, B&P condition, or strata condition included. Full deposit forfeited if purchaser fails to settle.',
    risk: 'high',
    rationale:
      'This is the highest legal risk in the contract. Purchasing without a finance condition means if your lender withdraws approval after exchange — due to a valuation shortfall, change in policy, or change in your financial circumstances — you will lose your full 10% deposit (approximately $150,000 on a $1.5M purchase) and may face further legal action for the vendor\'s losses. This condition is only acceptable if you have a fully unconditional, written finance approval from your lender before exchange. Do not proceed without consulting your mortgage broker and solicitor.',
  },
]

export function buildSeedContractReview(listingId: string): ContractReview {
  return {
    id: `review-${listingId}-demo`,
    listingId,
    buyerId: 'demo-buyer',
    uploadedAt: new Date().toISOString(),
    clauses: SEED_CLAUSES,
    summary:
      'This contract carries significant risk and requires careful attention before exchange. The four critical issues are: (1) a near-certain special levy of ~$6,640 for capital works with only $14,200 in the fund against $82,000 of required repairs; (2) no building and pest report — the vendor makes zero warranty on structural condition; (3) a "sold as is" clause stripping all fixture warranties; and (4) an unconditional purchase requirement with no finance protection — a failed loan means forfeiting the full 10% deposit. Obtain independent B&P inspection, strata report, AGM minutes, and unconditional finance approval before exchange.',
    riskScore: 72,
    reviewed: false,
  }
}
