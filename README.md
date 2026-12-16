# elapsed

Day counter (a single static `index.html`), the sibling of [deadline](https://github.com/ChristofferGamel/deadline).
Shows how many days have passed since a given date, and optionally
days × a fixed amount per day.

https://christoffergamel.github.io/elapsed/

Open the page without parameters to get a small form that builds the link.

## Parameters

| Param   | Example           | Meaning                                              |
| ------- | ----------------- | ---------------------------------------------------- |
| `since` | `2026-01-01`      | Start date. Required.                                |
| `title` | `Dage uden uheld` | Heading and tab title.                               |
| `rate`  | `2.5`             | Amount per day; shown as days × rate. Omit to hide.  |
| `unit`  | `kopper`          | Text shown after the amount.                         |
| `q`     |                   | All of the above packed into one base64url string.   |
| `edit`  |                   | Open the form pre-filled with the current link.      |

Example:

```
?since=2026-01-01&title=Dage%20uden%20uheld&rate=2.5&unit=kopper
```
