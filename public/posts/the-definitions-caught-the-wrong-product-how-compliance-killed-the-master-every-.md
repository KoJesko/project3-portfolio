---
title: "The Definitions Caught the Wrong Product: How Compliance Killed the \"Master Every Conversation\" Dream"
date: 2026-08-28
author: "Ported from Intentioned.tech"
description: "We spent a day reading statutes instead of writing code. Here is what we found, and why we think the definitions are aimed at something we are not."
tags: ["compliance", "child safety", "law"]
cover: "https://i.imgur.com/47ji1ng.png"
pinned: false
draft: false
---

*This article was enhanced with AI tools*

We spent a day reading statutes instead of writing code. Here is what we found, and why we think the definitions are aimed at something we are not.

What the laws say

Four states now regulate what they call AI companions. New York's has been in force since November 2025. California's since January 2026. Oregon and Washington arrive in January 2027. They are not identical, but they converge on the same test.

Washington asks whether a system creates "sustained relationship-building or emotional simulation." California asks whether it is "capable of meeting a user's social needs, including by exhibiting anthropomorphic features and being able to sustain a relationship across multiple interactions." Oregon asks whether it is "designed to simulate a sustained, human-like platonic, intimate or romantic relationship or companionship."

Read those again with a conversation practice tool in mind.

To practice a hard conversation, you need something on the other side of it that behaves like a person. That is not a design flourish. It is the entire mechanism. A practice partner that does not exhibit anthropomorphic features is a form, not a rehearsal. A practice partner that cannot sustain a scenario across multiple turns is a chatbot that forgets what you just said.

So the thing that makes practice work is the thing the definitions test for.

The difference the definitions do not see

Here is the distinction we think matters, and that no statute we read draws.

A companion product succeeds when you come back. Its metrics are session length, return rate, retention. Every design decision compounds toward you needing it more.

A practice product succeeds when you need it less. If you rehearse a salary negotiation with us four times and then go have the actual conversation with your actual manager, we worked. If you are still here in six months, rehearsing the same conversation, something has gone wrong that we should be embarrassed about.

Same anthropomorphic features. Opposite success condition. Identical treatment under the definitions.

We are not asking for an exemption on the honour system. We understand why nobody writes a statute that says "unless your intentions are good." But the difference between those two products is legible in the code. One has streaks, variable-ratio rewards, re-engagement nudges, and a message when you try to leave. The other does not. Oregon actually wrote that test — its minor provisions prohibit engagement-maximising reward schedules and guilt-inducing messages on exit. Those provisions are good. We adopted them as unconditional product constraints for every user, not just minors, because none of them becomes acceptable at eighteen.

That test — does the product try to keep you — is a better line than the one the definitions draw.

The clinical rules are not the problem

We want to be precise here, because it would be easy to be sloppy and wrong.

Illinois, Nevada, Rhode Island, and Maine prohibit AI from delivering therapy. Tennessee prohibits marketing an AI as a mental health professional. Those laws exist because people were harmed by products that presented as clinical care and were not. We think they are correctly aimed.

We are not therapy and do not want to be. We do not offer the product for clinical use anywhere. No persona claims credentials. That is a line we hold on purpose, and it is not a burden.

The friction is adjacent to it. Social skills practice sits close enough to that boundary that the boundary has to be maintained deliberately, in code and in copy, everywhere, forever. That is real work and it is fair work. We are not complaining about it. We are noting that a product built to help people talk to each other has to spend real effort establishing that it is not pretending to be a clinician — and that the effort scales with how useful the product is.

The part that actually costs

The obligations themselves are mostly reasonable and mostly cheap. Tell the user they are talking to an AI. Detect expressions of self-harm and refer to a crisis line. Do not generate content encouraging it. Give minors break reminders. We had most of that built before we read the statutes, because it is what you would build anyway if you thought about it for an afternoon.

What costs is the shape the compliance regime assumes.

Oregon requires the crisis escalation design to be established using "clinical best practices and expertise." That is right. It also means a licensed clinician has to review it, which means sourcing one, which is calendar time no amount of engineering compresses.

Washington requires an annual report to the attorney general. Oregon requires an annual published report. California requires a report to the Office of Suicide Prevention from July 2027. Three reporting regimes, three formats, three deadlines.

None of that is unreasonable for a company with a compliance function. All of it is a fixed cost, and fixed costs do not scale down. For local-first software, they land somewhere stranger still: many of these duties attach to the operator, and our operator is frequently a school, a clinic, or one person running our software on their own machine. We built the reporting tooling so a self-hosted operator can meet an obligation they may not know they have.

That is the actual asymmetry. Not that the rules are wrong. That they were written with a picture of a company in mind, and the picture is a cloud vendor.

What we did about it

We did not withdraw from anywhere. We are not going to.

We read the statutes — the actual chaptered text, not law-firm summaries, which turned out to matter more than once. We built to the strictest requirement across every jurisdiction and applied it uniformly, because the alternative is knowing where our users are, and we would rather not.

Along the way we found that our crisis referral was being silently dropped by a rendering bug, that a session could show someone in crisis a message about content violations, that utterances under 0.8 seconds were never screened, and that an audit log was writing identified crisis disclosures under defaults nobody had reviewed. Every one of those was ours. None of them was caused by regulation. All of them were found because reading the statutes made us go look.

That is the honest accounting. The rules pointed at things that were genuinely broken. We also think the definitions catch the wrong product, and that a test based on whether software tries to keep you would be a better one.

Both things are true. We are going to keep saying both.
