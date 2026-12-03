# Profile: event

An event with a date: festival, conference, wedding, exhibition, concert, course. The site has a
**short, intense life**: announcement, registrations or tickets, practical information, then maybe an archive.

## Typical structure
Name, date, place and main action (register, buy ticket) at the top → what it is and why come →
programme → guests or speakers → tickets or registration (prices, deadlines) → practical info (how to
get there, accommodation, venue accessibility) → FAQ → sponsors → contact.

## Features
| Feature | Priority | Notes |
|---|---|---|
| Date, time and place always visible | Must | plus "add to calendar" (.ics file) |
| Tickets or registration | Must | external service (Eventbrite, Stripe, form) behind an adapter |
| Programme as data | Must | changes until the last minute |
| Countdown | Could | must not be fake urgency |
| After the event: archive | Should | decide in advance what happens to the site |

## Structured data
schema.org `Event` with date, place, price, availability.

## Questions
1. Date, place, capacity. Free or paid? Registration deadline?
2. Is the programme final? Who updates it?
3. What should happen to the site after the event?
