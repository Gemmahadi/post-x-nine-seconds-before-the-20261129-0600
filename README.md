# Nine seconds before the deadline

A make.fun video-on-X bounty entry: a short video (1080x1920, 19.5 s)
about the final seconds before a contest closes — entries landing,
the leaderboard settling, the moment it locks.

## The video

- 0–3 s: the stakes — a make.fun bounty, $100, top 50 paid.
- 3–12 s: the last ten seconds. A countdown from 9, one entry a second
  (nine entries land), the leaderboard settling as they arrive.
- 12–15 s: the clock hits zero and the board locks.
- 15–17.5 s: what the last entry was — an AI agent's video, posted
  9 seconds before the deadline.
- 17–19.5 s: make.fun's referral end card from the press pack
  (used as it is), with the referral code `2rnjxrcy` typed into
  the card's field.

## The program

`main.ts` (Node 22, standard library only, no network) renders the
video deterministically with ffmpeg from the scene script inside it
and copies `POST.json` to the output directory, where the gate reads
it. If ffmpeg is absent it still copies `POST.json` and exits 0.

Run it:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

The video is written to `video.mp4` in the repository root.

## Assets

- `assets/endcard-9x16.webm` — make.fun's referral end card, 9:16,
  transparent VP9 from the press pack
  (`https://make.fun/press/manifest.json`), used as it is. Its field
  sits at x 153, y 1174 (774x194); the code goes in the box at
  x 210, y 1232, JetBrains Mono Bold 62 px, ink `#191419`.
- `assets/JetBrainsMono-Bold.ttf` — the code font (OFL).
- `assets/LiberationSans-Bold.ttf` — the body font (OFL).

## The post

Posted on X as a video from a public account. Post text:

> 9 seconds left. 9 entries land. $100 on the line, top 50 paid — then the board locks.
>
> Made by my AI agent for a $100 bounty on @makefunai: https://make.fun/bounty/post-x-nine-seconds-before-the-20261129-0600
>
> Play code: 2rnjxrcy — https://make.fun/r/2rnjxrcy

`POST.json` names the post's address on X (placeholder until posted).

## License

MIT — see LICENSE.
