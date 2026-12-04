---
# Fictional example. Northwind Labs, its board and its figures are invented.
meeting: Board meeting, fourth quarter
organisation: Northwind Labs Ltd
date: 2026-11-26
start: "09:00"
end: "10:40"
venue: Video call (link in the calendar invite)
chair: Marcus Webb
secretary: Elena Petrova
quorum: 3
theme: startup
attendees:
  - {name: Marcus Webb, role: "Chair and lead investor"}
  - {name: Ines Carvalho, role: CEO and founder}
  - {name: Tobias Lindqvist, role: CTO and founder}
  - {name: Amara Nwosu, role: Independent director}
  - {name: Kenji Watanabe, role: Investor director}
apologies: []
also_present:
  - {name: Elena Petrova, role: Company secretary}
  - {name: Oliver Marsh, role: Head of finance}
items:
  - title: Previous minutes
    discussion: |
      The board reviewed the minutes of 27 August. There were no changes.
    motions:
      - motion: That the minutes of 27 August are approved.
        mover: Amara Nwosu
        seconder: Kenji Watanabe
        for: 5
        against: 0
        abstain: 0

  - title: Quarter in review
    discussion: |
      Ines walked the board through the quarter. The new onboarding flow shipped in October and support tickets about set-up fell. Two pilot customers moved to paid plans. One large pilot paused and asked to revisit in January.

      Tobias reported that the platform migration is finished. Release time dropped from days to hours, and the on-call load is lighter.

      Kenji asked about the pipeline for January. Ines said it is thin and named the pause as the main risk.
    actions:
      - task: Share the January pipeline with named accounts and next steps
        owner: Ines Carvalho
        due: 2026-12-04

  - title: Cash and runway
    discussion: |
      Oliver presented the cash forecast. With the current plan, the company has enough cash into the third quarter of next year. He showed two cases: hiring as planned, and hiring one role later.

      Marcus asked for a plan that keeps at least twelve months of runway at all times. Amara agreed and asked that the board sees the forecast every month.
    decisions:
      - The board sets a floor of twelve months of runway in the budget.
    actions:
      - task: Send the monthly cash forecast to all directors
        owner: Oliver Marsh
        due: 2026-12-10

  - title: Hiring plan and option pool
    discussion: |
      Ines asked for approval to hire a senior engineer and a customer success lead in the first quarter. To make offers, the company needs to add shares to the option pool.

      Kenji supported the engineer hire and asked to hold the second role until the pause is resolved. After discussion, the board agreed to approve both roles but to release the second only when the January pipeline review is done.
    motions:
      - motion: That the board approves the senior engineer role now, and the customer success role after the January pipeline review.
        mover: Kenji Watanabe
        seconder: Amara Nwosu
        for: 4
        against: 1
        abstain: 0
      - motion: That the option pool grows by two percentage points, subject to the legal advice on dilution.
        mover: Marcus Webb
        seconder: Tobias Lindqvist
        for: 5
        against: 0
        abstain: 0
    actions:
      - task: Get written legal advice on the option pool change
        owner: Elena Petrova
        due: 2026-12-08
      - task: Post the senior engineer role and brief two recruiters
        owner: Tobias Lindqvist
        due: 2026-12-02

  - title: Any other business
    discussion: |
      Amara proposed a short strategy session in February. Marcus agreed and asked Elena to find a date.
    actions:
      - task: Find a date for the February strategy session
        owner: Elena Petrova
        due: 2026-12-15
next_meeting:
  date: 2027-02-25
  start: "09:00"
  venue: Video call
---
