---
title: How Nightcap knows which website you're on, and every other thing a post might need to show
description: Every Markdown feature a post might use.
date: 2026-12-20
flavour: lemon
---

An opening paragraph with **bold**, *italic*, ~~struck~~, `inline code`, a [link](https://example.com), an autolink https://example.com/a/very/long/path/that/never/breaks/because/it/has/no/spaces/at/all/and/keeps/going and a footnote[^1].

Hard break here  
second line. <kbd>⌘</kbd> + <kbd>K</kbd>, H<sub>2</sub>O, x<sup>2</sup>, <mark>marked</mark>.

# A first-level heading

## A second-level heading with `code` in it

### A third-level heading

#### A fourth-level heading

##### A fifth-level heading

###### A sixth-level heading

- one
  - nested
    1. deep one
    2. deep two
- two

1. first

   a second paragraph in a loose item

2. second

   ```js
   const inList = "a line in a list's own block, long enough to run past the edge of a phone";
   ```

- [ ] to do
- [x] done

> A quote, with a [link](https://example.com).
>
> - a list in a quote
>
> > a nested quote

| Left | Centre | Right |
| :--- | :----: | ----: |
| a longer cell that goes on for a while | `code` | 22 |
| supercalifragilisticexpialidocious_identifier_name | another_long_identifier_without_breaks | 333 |

```swift
let workspace = NSWorkspace.shared.notificationCenter.publisher(for: NSWorkspace.didActivateApplicationNotification).sink { print($0) }
```

    indented code

![A picture wider than the page](./wide.png)

<details><summary>More</summary>Hidden words.</details>

---

averyveryveryveryveryveryveryveryveryveryveryveryveryveryverylongwordthatcannotbreakanywhereatall

[^1]: The footnote, with `code`.
