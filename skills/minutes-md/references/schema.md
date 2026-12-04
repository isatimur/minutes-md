# Minutes file

One file is one meeting. Write it as YAML, as Markdown with YAML front matter (between `---` lines), or as JSON. The JSON Schema is in [../schema.json](../schema.json).

Quote times (`"19:30"`) and any text that holds a colon. Write dates as `YYYY-MM-DD`.

## The meeting

| Field | Required | What it holds |
| --- | --- | --- |
| `meeting` | yes | The name of the meeting, up to 120 characters. |
| `date` | yes | `YYYY-MM-DD`. Must be a real date. |
| `items` | yes | The agenda items, 1 to 40. See below. |
| `organisation` | no | The group, up to 80 characters. |
| `start`, `end` | no | `HH:MM`, 24-hour. Quote them. |
| `venue` | no | Place or video call, up to 120 characters. |
| `chair`, `secretary` | no | A name each. They fill the signature block. |
| `attendees` | no | People present. A name, or `{name, role}`. Up to 60. |
| `apologies` | no | People who sent apologies. |
| `also_present` | no | Guests and staff, not members. |
| `quorum` | no | How many members must be present. The page says whether it was met. |
| `status` | no | `draft` stamps "Draft for approval". `approved` stamps "Approved". |
| `next_meeting` | no | `{date, start, venue}`. |
| `theme` | no | `parish`, `startup`, `residents`, `register` or `club`. Default `club`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter`. Default `a4`. |
| `lang` | no | Language tag. Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. Printed words exist for `en`, `ar`, `pt`, `es`, `fr` and `de`. |
| `labels` | no | Change any printed word, such as `{present: "Here", decisions: "Resolutions"}`. |

## An item

| Field | What it holds |
| --- | --- |
| `title` | Required. Up to 120 characters. |
| `discussion` | Up to 4000 characters. A blank line starts a paragraph. Lines that start with `- ` form a list. |
| `motions` | A list of motions. See below. |
| `decisions` | A list of text lines the meeting agreed without a vote. |
| `actions` | A list of actions. See below. |

Items are numbered in order. Every carried motion and every decision gets a reference `D1`, `D2`, and so on, and joins the decisions register. Every action gets `A1`, `A2`, and joins the action table.

## A motion

| Field | What it holds |
| --- | --- |
| `motion` | Required. The wording, such as "That the accounts are adopted." |
| `mover`, `seconder` | Names. |
| `for`, `against`, `abstain` | Whole numbers. |
| `result` | `carried`, `lost`, `tied`, `withdrawn` or `deferred`. Optional: the engine works it out from the counts. Set it for a casting vote or a motion with no count. |

## An action

| Field | What it holds |
| --- | --- |
| `task` | Required. What must be done. |
| `owner` | One person. A role such as `Treasurer` also counts when someone present holds that role. |
| `due` | `YYYY-MM-DD`. |

## What `validate` checks

Errors stop the render:

- A date or time in the wrong form, an unknown field, an unknown theme.
- A vote count that is not a whole number.
- More votes than people present (`for + against + abstain` above the number of `attendees`).
- A `result` that contradicts the counts (carried with more against than for).

Warnings flag gaps. `validate --strict` turns them into failures:

- An action with no owner, no due date, an owner who is not on the attendee list, or a due date before the meeting.
- A motion with no mover, no seconder (when carried), no counts and no result, or the same person as mover and seconder.
- A quorum not met, a chair or secretary who is not listed, a person in both attendees and apologies.
- A next meeting that is not after this one.

## Example

```yaml
---
meeting: Autumn term meeting
organisation: Oakfield Primary Parent Teacher Association
date: 2026-10-14
start: "18:00"
end: "19:20"
chair: Zoë Marchetti
secretary: Rajan Patel
quorum: 4
theme: club
attendees:
  - {name: Zoë Marchetti, role: Chair}
  - {name: Rajan Patel, role: Secretary}
  - Nkechi Eze
  - Ingrid Solberg
items:
  - title: Christmas fair
    discussion: |
      The fair is planned for Saturday 5 December.
    motions:
      - motion: That the PTA sets a budget of £400 for the Christmas fair.
        mover: Ingrid Solberg
        seconder: Nkechi Eze
        for: 3
        against: 0
        abstain: 1
    actions:
      - task: Book the school hall
        owner: Zoë Marchetti
        due: 2026-10-23
next_meeting:
  date: 2027-01-13
  start: "18:00"
---
```

Full examples are in the repository's `examples/` folder.
