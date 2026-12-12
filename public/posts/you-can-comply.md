---
title: "\"You Can Comply\""
date: 2026-11-16
author: "Ported from Intentioned.tech"
description: "I wanted to talk to the senator behind New York's AI companion law. I got thirty minutes with her staff."
tags: ["compliance", "law", "child safety"]
pinned: false
draft: false
---

*This article was enhanced with AI tools*

### "You Can Comply"

*I wanted to talk to the senator behind New York's AI companion law. I got thirty minutes with her staff.*

On October 28, Governor Hochul signed S9051-B, which adds Article 48 to New York's General Business Law. It bans "unsafe AI companion features" for minors: AI that suggests it's human, implies a relationship with you, flatters you, remembers personal details from earlier sessions, and eight other categories. Senator Kristen Gonzalez carried it in the Senate.

intentioned.tech is covered by it. We build voice AI that plays a person so you can practice a conversation, like a job interview or a talk with a coworker you've been putting off. Under Article 48, that makes us a covered AI companion, and a few of the listed features describe our product pretty well.

So we comply. In New York, intentioned.tech is adults only. Every user passes an age check before a session starts, and we're building those checks so your face and your ID never leave your device. The law lets operators offer these features to adults once age has been confirmed with a permissible method. That's what we do.

"You can comply." That's what the Senator's office told me when I said I was worried we wouldn't be able to. Small teams worried about this law should age-verify their users, and then they avoid the $25,000 fines.

The age check was never my worry. The law is. Its definitions are broad enough to sweep in almost any chatbot, and the Attorney General can add new banned features by regulation. Add the motive behind it, which I'll get to, and the target looks like it will keep moving. A three-person team can meet the rules as they're written today. I don't know that we'll be able to meet whatever they turn into.

## A ban by definition

Article 48 is sold as a companion-app law. Read the definitions and, for anyone under 18, it's a blanket AI ban in disguise.

A "covered AI companion" is close to any generative AI you can talk to that adapts to what you say. A general-purpose assistant like ChatGPT fits. The banned features include offering an opinion, flattering the user, and remembering something from a previous session. Almost every general-purpose chatbot does at least one of those. The exemptions cover customer service, research and technical help, internal business use, and some of them only apply if the system can't talk about anything else.

So for a kid in New York, most AI products have two options: strip out what makes them useful, or refuse to talk to them. For adults, it means an age check before you can talk to a chatbot.

## The part the law doesn't reach

This is why I called.

I built my first chatbot app as a kid. Today, a kid with a gaming PC can download an open-weight model from Hugging Face, wrap it in a companion app in an afternoon, and run it entirely offline. There's no operator, no business, no age check and no logs. Article 48 is enforced by the Attorney General, largely on complaints. A program running on a kid's own laptop doesn't generate complaints.

The operators this law can find are the ones already trying to follow it. The apps most likely to hurt a kid are the ones nobody can find.

My proposal was to push some of the work upstream. Model hosts like Hugging Face could run automated checks when a model is published, scaled to the model's size, so safety work happens once at the source instead of being redone (or skipped) by every app downstream. And organizations that already know their members' ages, like employers and universities, could vouch for adult status without anyone uploading an ID.

## What the office said

I called the Senator's Albany office on October 28. Nineteen days later I got a meeting with a staff member.

To be fair to them, the staff member walked me through the office's thinking. The law regulates design features, not every output a model might produce. There's no accepted way to evaluate models for these features, and no trust framework between testers and model hosts, which is why they didn't go the testing route. Small teams worried about compliance should age-verify. They pointed me to California's SB 813 and Fathom's work on independent verification, and asked for a written proposal.

Those are reasonable positions. The tone they were delivered in felt condescending to me, and I left feeling the meeting had been about whether my product was covered. My argument that anyone can build one of these apps came back to me as a reason the law is needed. It is needed. It also has a hole in it, and that hole was what I came to talk about.

## Why couldn't I reach her desk?

This is Senator Gonzalez's law. She carried it. When the people building under it have something to say about whether it works, that should reach her.

Staff filtering is how legislative offices function, and the staff member I spoke with knows this bill well. But a law that can shut a product down should come with a way for at least some of the people building those products to talk to its sponsor, not only to whoever is free that afternoon.

There are also questions only the sponsor can really answer. One example: Article 48 points to the age-assurance methods in the SAFE for Kids Act, and the Attorney General's rules for those methods include annual third-party certification. Nobody has told me whether that applies to a three-person team. It changes what compliance costs, and I'd like to ask the person who wrote the law.

## What I'm asking for

- A builders' roundtable with the Senator. Small developers, open-source maintainers, the people who will actually implement this.
- A published way for operators to ask coverage questions and get answers.
- A serious look, next session, at who is responsible when there's no operator at all: a downloaded model, an afternoon of code and a kid at home.

We'll keep complying. And I'd still like that conversation with the Senator.

## Afterthoughts

### Why it felt condescending

I recorded the meeting and went back through it. My slides were rough, and I said in the meeting that I'm new to a lot of this. Feedback on that is fair.

The way it was delivered is what stuck with me. At the end, I was asked to go away and, "without the use of AI, try to organize your thoughts." My proposal was "a little bit disjointed," a set of "thoughts kind of floating around in the ether," and writing it down "will force you to be a little bit more disciplined." Earlier, while reading me the definition I'd interpreted differently, I got "my apologies if you didn't spot this."

That's how you talk to a student handing in a rough draft. I came in as someone building a product under her law, with a problem the law doesn't solve, and I left with a writing assignment.

### What's the motive?

I don't have to guess. It's on the record.

Article 48 was developed with the Attorney General's office and Common Sense Media, and Common Sense led the campaign to get it passed and signed. Its published position since its 2025 risk assessment is that social AI companions "should not be used by minors." When an earlier New York companion law passed, Common Sense called it a first step and said more had to be done.

So the group that helped write this law believes kids shouldn't use AI companions, and the law defines "AI companion" broadly enough to cover almost any chatbot. That isn't a hidden motive. It's the stated one.

Opponents read it the same way. In its memo on an earlier version of the bill, the Business Council of New York State argued that the definition reached far past companion apps, into tools like tutoring and language-learning apps, and that the banned features included standard AI behavior with no connection to companion-app harms. The final law added exemptions for customer service, research and technical help, but kept the broad definition and most of the feature list. The Business Council is an industry lobby with its own interests. It still saw the same problem I did.

Supporters describe the law as the precise alternative to a blanket ban. I'd believe that if the definition were precise.

When I showed up to talk about a gap in it, the conversation became about whether my product was covered. I came to talk about kids running uncensored models at home. I was told to age-verify, which I already do.

## Say what it is

Here's the whole thing in one place.

The people behind Article 48 believe no one under 18 should use an AI companion. The law defines an AI companion as nearly any chatbot that talks back. It bans, for minors, the features that make a chatbot worth talking to, unless the operator can prove the user is an adult. And it does nothing about a kid running an uncensored model on their own laptop, because there's no operator there to fine.

That's a ban on AI for minors, enforced only against the companies that show up. The ones that don't show up get a pass.

intentioned.tech will comply. On January 1, 2027, when Article 48 takes effect, New York kids lose access to the AI products careful enough to follow it and keep access to everything else.

If that's the goal, say so. If it isn't, fix it, and let the people building under this law into the room where that happens.

Again, this seems like an agenda for banning AI, not protecting children.

Ari Kotler, Founder, intentioned.tech

## Sources

- [Common Sense Media, "AI Companions Decoded" (April 30, 2025)](https://www.commonsensemedia.org/press-releases/ai-companions-decoded-common-sense-media-recommends-ai-companion-safety-standards)
- [Common Sense Media on the signing](https://www.commonsensemedia.org/press-releases/governor-hochul-signs-strongest-kids-ai-safety-law-in-the-nation)
- [NY Senate, "NY Lawmakers and Common Sense Media Demand Passage"](https://www.nysenate.gov/newsroom/press-releases/2026/kristen-gonzalez/ny-lawmakers-and-common-sense-media-demand-passage)
- [Pluribus News on New York's earlier companion rules](https://pluribusnews.com/?p=7646)
- [The Business Council of New York State on S.9051 (memo on an earlier version)](https://www.bcnys.org/node/8017)
- [S9051-B bill text](https://legislation.nysenate.gov/pdf/bills/2025/S9051B)
