---
# Fictional example with gaps on purpose. Run: validate examples/rough-notes.md
# It shows what the checks flag: no owner, no date, no seconder, a quorum not met.
meeting: Neighbourhood watch catch-up
organisation: Harbour Row Neighbours
date: 2026-12-02
start: "18:30"
end: "19:10"
venue: The back room at the Anchor Cafe
chair: Gwen Abbott
secretary: Nico Ferreira
quorum: 5
status: draft
theme: club
attendees:
  - {name: Gwen Abbott, role: Chair}
  - {name: Nico Ferreira, role: Secretary}
  - Imogen Clarke
apologies:
  - Dev Anand
items:
  - title: Lighting on the harbour steps
    discussion: |
      The two lamps at the top of the steps are out again. Imogen thinks the timer is faulty.
    actions:
      - task: Report the lamps to the council
        due: 2026-12-09
      - task: Check the timer box with the cafe owner
        owner: Imogen Clarke

  - title: Winter patrol rota
    discussion: |
      Three people can cover the Thursday walk. Gwen wants a fourth for Saturdays.
    motions:
      - motion: That the Thursday and Saturday evening walks run until the end of March.
        mover: Gwen Abbott
        for: 3
        against: 0
        abstain: 0
next_meeting:
  date: 2027-01-06
  start: "18:30"
  venue: The back room at the Anchor Cafe
---
