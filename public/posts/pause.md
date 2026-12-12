---
title: "We're Pausing Development: Here's Why"
date: 2026-09-15
author: "Ported from Intentioned.tech"
description: "Read this for Important Information Regarding Intentioned.tech"
tags: ["privacy", "safety", "business"]
pinned: false
draft: false
---

### We're Pausing Development

Effective today, we are pausing all development on Intentioned indefinitely.

Two reasons, unrelated to each other. Both are below.

## The regulatory reason

New York's legislature passed S9051B in June. If signed, it adds Article 48 to the General Business Law on January 1, 2027, and it prohibits a list of specific behaviors when the user is a minor. Among them: generating outputs that suggest the system is a character, implying a professional or authority-figure relationship with the user, and using anything the user said about themselves more than twelve hours ago.

Those are not incidental features of a conversation practice tool. They are the tool. A scenario where you rehearse a hard conversation with a difficult manager requires the system to play a difficult manager.

The statute's exclusions cover customer service, internal business use, and technical assistance. They do not cover classrooms. A school district deploying a practice tool to students falls outside every exclusion in the bill, so the students the law exists to protect would get the most stripped-down version of the product.

That looks to us like a drafting error, and we said so in writing to the Governor's counsel. Whether it gets fixed is not our call, and we are not going to ship into New York schools on a guess about what the legislature meant.

## The other reason

We built a system that runs adversarial personas, scores how you deliver under pressure, and adapts to you. It runs entirely on your own hardware, with no telemetry, because we believe rehearsal should be private.

The same properties that make it good for practicing a difficult conversation make it a private, unobservable rhetoric trainer. Point it at a different scenario library and it teaches something else. We have no visibility into what anyone writes, by design, and we consider that correct. It also means our only control over misuse is deciding who gets a copy at all.

We have been careful about that. Every deployment is consulted, there is no self-serve tier, and the scenario format has never been published. All of which describes how three people have exercised judgment for nine months. The product outlives the three people, and it carries none of that with it.

We would rather stop and think about this than find out we were wrong at scale.

## On the source release

We said the source would be published. It will not be.

The honest version is that we cannot put an unconstrained engine into the world while the law around it is still being written. Article 48 attaches liability to whoever operates the thing. A published engine becomes somebody else's obligation, compiled by people who never agreed to carry it, in a legal environment that changes again in January. We are not comfortable handing that out and calling it a gift.

We know what this looks like coming from us. We have argued for the right to repair the things you own and against shipping people software they cannot inspect, and we still believe both of those. This is a commitment we made and are not keeping, and the reason does not make it not that.

## What happens now

Existing pilot partners will hear from us directly this week. Nobody finds out their deployment status from a blog post.

No code is being deleted. No data is being touched, because we never had any.

We do not have a date for resuming, and we are not going to invent one.
