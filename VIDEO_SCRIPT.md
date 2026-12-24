# Video Script — WarungAgent (human narration, < 2 minutes)

Rules reminder: video must be **under 2 minutes**, show the project running
in a browser, include **the entrant explaining the project** (not AI-generated
narration), be public on YouTube, and contain no third-party trademarks or
copyrighted music. Submission materials must be in English or translated —
so narrate in English below, with the Indonesian order text visible on screen
(it is part of the demo; the narration explains it).

Target: **~105 seconds** at a calm pace. Script is ~240 words ≈ 110 seconds
at 130 wpm; trim the bracketed sentence if the take runs long. Record screen
+ voice in one take if possible; face cam optional. No background music.

## Narration script (read as-is, in your own voice)

> Hi, I'm Ahmad from Indonesia. Millions of small food stalls here take
> orders as messy WhatsApp chats, and owners retype them by hand — wrong
> quantities, wrong prices, sold-out items discovered too late.
>
> This is WarungAgent, an open agentic website. It publishes its agent
> network as JSON — five agents: intake, menu and stock, quote, audit, and
> confirmation — and runs them right here in the browser. No API key needed.
>
> Watch: "two spicy chicken rice and two iced teas, pickup at twelve thirty,
> name Budi." The agents parse it, check stock and prices, and quote
> forty-six thousand rupiah, with a trace of every step.
>
> Now a harder one: number words, "without sambal", delivery. Handled.
> And here, a sold-out item and an unknown item, pizza — the audit agent
> refuses one and flags the other instead of guessing.
>
> [Another website's agent can call this network too, and it only ever
> receives a draft.]
>
> The trust boundary is the point: the agent never sends a message, never
> takes payment, never changes real stock. It prepares a WhatsApp-ready
> draft, and a human approves before anything happens.
>
> WarungAgent brings the open agentic web to the smallest businesses in
> Indonesia — starting with the warung on your street. Thank you.

Word count ≈ 235. If over 1:55, drop the bracketed sentence and shorten the
pause between demos.

## Shot list (screen recording, 1080p, browser zoom ~110%)

| Time | Screen | Narration cue |
|---|---|---|
| 0:00–0:12 | Hero of hosted site; cursor on title + badges | "Hi, I'm Ahmad…" problem |
| 0:12–0:25 | Scroll slightly: catalog visible, sold-out item visible; briefly show `agent-manifest.json` tab | "publishes its agent network as JSON… five agents" |
| 0:25–0:45 | Back to site, click **Contoh rapi**; trace + cart Rp46.000 + draft appear | "Watch: two spicy chicken rice…" |
| 0:45–0:58 | Click **Tanpa sambal + antar**; point at removals/delivery fee in trace | "Now a harder one…" |
| 0:58–1:12 | Click **Ada yang habis + tak dikenal**; audit warning box visible | "sold-out… flags instead of guessing" |
| 1:12–1:22 | Click **Simulasikan panggilan eksternal**; JSON result with `sent:false` | bracketed sentence (optional) |
| 1:22–1:40 | Highlight draft summary + "Terapkan ke keranjang" human button; do **not** claim sending | "The trust boundary is the point…" |
| 1:40–1:50 | Back to hero / judge summary | closing line |

## Recording checklist (Ahmad)

- [ ] Use the **hosted public URL**, not `file://`, so judges see the real thing.
- [ ] Close personal tabs/notifications; no WhatsApp numbers, emails, or keys on screen.
- [ ] Speak the narration yourself; no AI voice, no copyrighted music.
- [ ] Keep total runtime **under 2:00**; export MP4, upload public to YouTube.
- [ ] Title suggestion: `WarungAgent — Open Agentic Web Challenge demo`
- [ ] Description: one line + site URL + "Narration by the entrant; AI assistance disclosed in the Devpost submission."
