# Maintara redesign brief

## The prompt

> Act as a senior UI/UX engineer. Redesign every page of Maintara, a CMMS for one
> company with invite-only accounts. The people using it are maintenance managers,
> technicians on the shop floor (often on a phone) and viewers. Make it look like a
> tool built for a plant, not a generic SaaS template. Show the product itself
> rather than stock art, and explain spare-parts control with animation that
> teaches something. Claim nothing the product does not do. Meet WCAG AA, work
> from 360 px wide, and respect reduced-motion.

## What the references do well

Looked at on 31 December 2026: getmaintainx.com, oxmaint.com, ifactoryapp.com
(first screens and page text).

| Pattern | Seen on | Decision |
|---|---|---|
| Outcome-first headline with one clear action | all three | Take |
| Product screen in the hero | MaintainX | Take, as a working demo built in HTML |
| Dark blueprint-grid hero | MaintainX | Take the idea, in graphite and safety amber |
| Module-by-module sections with tabs | MaintainX | Take |
| Numbered "how it works" | Oxmaint, iFactory | Take, as a scroll-driven stock story |
| Parts-shortage section with low-stock alerts | MaintainX | Take, and make it the centrepiece |
| Sticky header with few links | all three | Take |
| Industry grid | Oxmaint, iFactory | Leave: this is one company's system |
| Client counts, percentage savings, case studies | all three | Leave: we have no such data |
| Certification badges | MaintainX | Leave: we hold none |
| AI, computer vision, sensor claims | all three | Leave: not built |
| Free sign-up, demo booking, pricing | all three | Leave: accounts are by invitation |
| Chat bubble, announcement bar | Oxmaint, MaintainX | Leave |

## Rules that keep it from looking generated

- One accent (safety amber) on graphite and warm off-white. No purple or rainbow gradients.
- Condensed display type for headings, a plain sans for text, monospace for codes and quantities.
- Square-ish corners and hairline rules, like a job card. No glassmorphism, no emoji icons.
- Uneven, content-led layouts instead of rows of three identical cards.
- Every animation shows a change of state: a part used, a level falling, a flag raised.
- Example data is labelled as example data.
