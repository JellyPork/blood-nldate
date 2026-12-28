# Working on nldate

Blood isn't Rust. Read `blood guide language` and `blood guide traps` before you write any.

| Path | Holds |
|---|---|
| `nldate/nldate.blood` | Public types |
| `nldate/words.blood` | What each word means, per language |
| `nldate/token.blood` | Text to tokens |
| `nldate/parse.blood` | `find`, `find_all` and the grammar |
| `nldate/calendar.blood` | Day arithmetic |
| `cli/` | Example program |
| `oracle/` | Comparison with chrono-node, which needs Node |

Finish with `blood check && blood lint && blood test && blood test --release --skip-tag property`, then
build `nldate-cli` and run `oracle/compare.mjs`.

- `Parser` methods are private to their file, so the whole grammar lives in one file.
- A new phrase needs a line in `nldate_tests.blood`. If it could match ordinary text, add a line to
  "ordinary text has no dates" too.
- Never copy an expected date from this package's own output. Work it out from a calendar.
- Any text must be safe to parse, in time that grows with its length.
