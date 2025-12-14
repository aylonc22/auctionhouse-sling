Your goal is to build a small “Auction House” web app where users can create auctions
and place bids. All connected users should see live updates (e.g., new bids, countdown
timers, outbid notifications). Changes made by one user must propagate instantly to
others and user actions must also reach the server immediately—no periodic polling.
The challenge should include Client-side withone of the following frameworks: React.js ot
Angular.js and Back-end side with Node.js.
Important: Do not use AI tools or code generators of any kind for this assignment. All work must be
your own.

Core Requirements (MVP)
1) User flows

● Create auction:

○ Every action should include: title, description, starting price, currency, end
time (must be in the future).
○ Optional: reserve price.
● Browse & view auctions:
○ List of Active, Scheduled, and Ended auctions.
○ Auction detail page shows current highest bid, bid history, remaining time
(live countdown), and participants online.

● Place bid:
○ Bids must be strictly higher than current highest (by at least a small
increment, e.g., $1).
○ If outbid, users should receive an immediate notification even if they’re
on a different page/tab/device.
● Auto-extend (anti-sniping):
○ If a bid arrives within the last 10 seconds, extend the auction by +15
seconds and notify viewers instantly.

- No need to implement any Sign-in method- no email or password are
required. When a user enters the platform he just insert the user name he
wants.

2) Real-time constraints (the “hidden” requirement)
● End-to-end latency < 300ms between a valid new bid and it appearing for all
connected viewers.

● No client-initiated periodic polling (e.g., setInterval fetch every X seconds is
not allowed).
● The server must be able to push events to clients (new bid, countdown tick,
auction ended, outbid notice), and clients must be able to emit actions to the
server (submit bid, join/leave auction room).
● Clients must reconnect automatically after temporary network loss and
resubscribe to relevant auction updates without a full page refresh.

These constraints are intentionally specified to push you toward a bidirectional,
event-driven transport.
3) Backend (Node.js)
● Use Node.js + Express.
● Expose a minimal REST API for:
○ Connect+Auth (simple), create/list auctions, read one auction, place bids
(server validates and persists, then broadcasts).

● Implement an event layer that:
○ Broadcasts to all subscribers in an auction “room” upon relevant changes.
○ Sends targeted notifications (e.g., “you were outbid”).
● Concurrency & correctness:
○ Guarantee atomic bid placement (no two concurrent bids can both
become highest).
○ Enforce increment rules, end-time, and reserve price logic.
○ Consider idempotency for bid submission (e.g., via bid clientId).

● Timekeeping:
○ The server is the source of truth for the auction end time and extensions.
○ Emit a server-authoritative countdown tick (e.g., 1 Hz) only to clients
viewing that auction.

4) Frontend (React)
● UI must include:
○ Show live bid updates, live countdown, and outbid toasts.
○ Reflect disabled state when placing a bid; show validation errors.
○ Handle reconnect gracefully (e.g., banner that you’re
offline/reconnecting).

● Keep it clean and functional (no need for pixel-perfect design).

Non-Functional Requirements
● Clarity & structure: sensible folder structure for client and server, and clear
README with how to run locally. Add an "Assumptions" section and add any
assumptions and decisions you may take about the platform you are building.
● Error handling: server returns meaningful errors; client shows them nicely.
● Security basics: validate payloads - don’t trust client amounts or times.
● Performance:
○ Only broadcast to clients subscribed to a given auction.

○ Avoid N+1 reads on hot paths (e.g., when listing active auctions).
● Testing:
○ (Bonus) unit tests for the bidding rules and auction extension logic.
○ (Bonus) an integration test that simulates two concurrent bids.

Explicit Constraints (to encourage the right choices)
● Updates must be delivered via a bidirectional channel where the server can push
events and clients can emit actions back without an HTTP request/response
cycle.
● Don’t use polling mechanisms (e.g., fetch every X seconds).
● No server-side HTML rendering tricks to force refreshes.
● No third-party real-time services (e.g., Pusher, Ably, Firebase RTDB).

● Submission:
○ A GitHub repo with client/ and server/ folders.
○ A top-level README.md including: setup, .env samples, scripts, and a
short “Architecture & Decisions” section explaining your real-time
approach and concurrency control.
○ Include a short demo video (up to 3 minutes) showing two browser
windows bidding and the anti-sniping extension triggering.

● Timebox: Aim for 6-8 hours net effort. It’s okay if you don’t finish all stretch items
- prioritize correctness and the real-time behavior.

No AI policy: Please do not use any AI assistants or code generators..

Feel free to make assumptions about the system and make decisions, just be sure to
document them and add them to the "Read Me" file under the "Assumptions" section.