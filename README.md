# elapsed

Count-up timer, the sibling of [deadline](https://github.com/ChristofferGamel/deadline).
Shows how long it has been since a given moment, and optionally a value that
accumulates at a fixed rate.

https://christoffergamel.github.io/elapsed/

Open the page without parameters to get a small form that builds the link.

## Parameters

| Param   | Example            | Meaning                                              |
| ------- | ------------------ | ---------------------------------------------------- |
| `since` | `2026-01-01T08:00` | Start time (local time). Required.                   |
| `title` | `Dage uden uheld`  | Heading and tab title.                               |
| `rate`  | `2.5`              | Amount that accumulates per `per`. Omit to hide.     |
| `per`   | `day`              | `hour`, `day` (default), `week`, `month` or `year`.  |
| `unit`  | `kopper`           | Text shown after the accumulated amount.             |
| `dec`   | `2`                | Decimals on the accumulated amount (default 2).      |
| `q`     |                    | All of the above packed into one base64url string.   |
| `edit`  |                    | Open the form pre-filled with the current link.      |

Example:

```
?since=2026-01-01T08:00&title=Dage%20uden%20uheld&rate=2.5&per=day&unit=kopper
```
