---
title: "Why your voice never leaves your device"
date: 2026-06-29
author: "Ported from Intentioned.tech"
description: "Intentioned.tech could harvest more of your life than almost anything else you've installed. This is the architecture, and the argument, for why it doesn't."
tags: []
cover: "https://i.imgur.com/s97JZbh.png"
pinned: false
draft: false
---

> Ari Kotler signed into CTL Dash, viewing his own server logs. Censored for privacy.

---

As I write this, I'm logged into my own production dashboard, staring at raw server logs from the live app.

Do you see the above? Honestly, I could end the blog post right here.

That screenshot is the entire problem with cloud software, compressed into one frame. Whoever runs the server can read the server. There's nothing especially evil about that. If your data crosses someone else's machine, someone on the other end *can* see it, and the only thing standing between "can" and "does" is a promise, a policy, and a privacy page that gets quietly rewritten the week the company is acquired.

So let me tell you exactly how much Intentioned.tech *could* see and why it sees none of it.

## How much can we get from you? A ton.

Intentioned.tech is a voice app. You talk to it; it talks back. To do its job at all, it has to listen: to your words, your pace, your filler, the scenarios you're rehearsing, the hard conversation you're dreading at work, the interview you can't afford to bomb. Your voice itself is biometric: a fingerprint you can't change and didn't choose. An app with a live mic and a transcription pipeline is, architecturally, one of the most invasive things you will ever run.

Given that kind of access, here's the standard industry playbook for what to do with it. Phone it home. Keep it forever, because storage is cheap and deleting something you might monetize later feels like leaving money on the table. Then sell it, or "share" it, which is the same verb in a nicer coat, to third parties, first parties, and anyone with a data-licensing budget and a straight face.

### We are different.

The whole app is built on *not* doing that. Your audio and your transcripts never leave your GPU. The language model, the speech-to-text, the text-to-speech (Gemma, Parakeet, Kokoro) all of it runs locally, on your hardware, sized to fit on a consumer graphics card. There's no API key and no account, because there's nothing on our end for an account to point at. And whatever does get written to disk gets wiped on an automatic cleanup every night at 3AM.

This is a privacy *architecture*, not just a *policy*. One is a promise. The other is a fact.

And the reason we built it this way is sitting in the next image.

![A sensitive discussion about prior police conviction](https://i.imgur.com/sBnh9Il.png)

That's the kind of thing a person might actually say to a practice-conversation tool: rehearsing how to talk about a prior conviction before a job interview, a parole hearing, a first conversation with a new partner. Exactly the kind of moment the tool exists for. Now picture yourself as the cloud operator, and picture that conversation landing in your logs because your safety system flagged it.

## Once it's flagged, someone has to act

Here's the part people miss about "AI safety" on the cloud. The danger was never just that some bored employee might read your chats. It's that an automated system is *classifying* them. A classification is a record, and a record creates a duty.

The moment your system flags a conversation, you can't un-flag it. You knew. And once a company "knew," its incentives flip hard toward forwarding: mandatory-reporting laws in some categories, civil liability in others, and the simple PR arithmetic that "you had it in your logs and did nothing" is a sentence no legal team ever wants to read back in a deposition. So the rational, self-protective move for a cloud operator is to send the *sussy* interactions on to someone. Your private rehearsal quietly becomes a lead.

Our AI runs locally (tuned to whatever you need it to satisfy, HIPAA, GDPR, or just your own nerves) and cleans up after itself at 3AM. There is no phone-home. There is no flag. There is nobody on our end forwarding your conversations to the police, because there is nothing on our end to forward.

## "But I have nothing to hide"

> *CEO's Note: I wish I got a dollar every time someone said that. I'd be richer than Elon.*

The "nothing to hide" line quietly assumes two things, and both are false: that the system works correctly, and that it gets used fairly. Here's what happens when neither holds.

Meet **Angela Lipps**, a 50-year-old grandmother of five from Elizabethton, Tennessee. Fargo, North Dakota police were chasing a bank-fraud ring: someone using a fake U.S. Army ID to pull tens of thousands out of local banks. They ran facial recognition on the surveillance footage, and the software pointed at her. She had never been to North Dakota. She had never been on an airplane. None of it mattered. U.S. Marshals arrested her at gunpoint in her own home in July 2025, while she was babysitting four kids. She sat in a Tennessee jail with no bail for 108 days, got shipped to Fargo, and waited until December 19 for anyone to interview her for the first time, more than five months in. On Christmas Eve the case was dismissed and she was released, in summer clothes, into the North Dakota snow, a thousand miles from home, with no way back. She lost her house, her car, and her dog. Her lawyer's verdict on the whole thing: *"Ridiculous case - never should have happened."*

And she wasn't even the only one. **Kimberlee Williams**, a grandmother in Oklahoma, was arrested on a Maryland warrant after Maryland police trusted a bad facial-recognition match. She'd never been to Maryland either. Six months in jail: Oklahoma, then two counties in Maryland, before the charges were dropped and she was let out onto the street in mid-December with no phone and no money. She was the *fourteenth* person known to be wrongfully arrested by that one technology. Fourteenth that anyone bothered to count.

Neither woman had anything to hide. That was never the point. "Nothing to hide" only protects you in a world where the machine never errs and nobody ever abuses it, and that is not the world we live in. The real one is the one where a face, a license plate, or a flagged transcript is enough to put you in a cell for months while everyone waits for the paperwork to catch up to your innocence.

## It's already creeping toward cloud AI

None of this is hypothetical, and it isn't even new. AI has already been pointed at crime-fighting, and it's done it badly - facial recognition jailing grandmothers, license-plate readers triggering guns-drawn stops over a single misread digit. The logic is always identical: scan everything, flag the suspicious, escalate when obligated.

There is no reason logic should stop at cameras. It is only a matter of time before it reaches cloud AI assistants - the chatbots and voice tools people now narrate their entire lives to. The instant your assistant runs on someone else's servers, it is one policy change, one subpoena, one breach, or one overconfident classifier away from becoming evidence. Not because anyone set out to betray you. Because that is what data on someone else's machine eventually becomes.

## Why your voice never leaves your device

So here's the actual answer to the question in the title.

Your voice is the most intimate thing you own. It's biometric, it's your literal words, and it carries who you talk to, when, and about what. There is exactly one way to guarantee it is never flagged, never forwarded, never subpoenaed, never breached, and never sold: make sure it never leaves the machine in the first place.

We didn't write you a policy promising not to look. We built a system with nothing to look at. The audio dies on your GPU. The transcript is gone by 3AM. The logs I'm staring at right now, the ones I joked about ending this post with, contain your conversations, but because they are not sent to us, they are useless (again, this is our demo server, so in this particular example, it is sent to Intentioned.tech).

That's not a pinky-swear. That's just where the wires go.

**— Intentioned.tech**

---

*The usual clarification: "Never leaves your device," "runs locally," and "no telemetry" describe Intentioned.tech's core interface using local LLMs. If you configure an external provider (OpenAI, Anthropic, Google, etc.), your audio context is sent to that provider. Review their privacy policies. The Lipps and Williams cases are drawn from public reporting; we paraphrase, you verify. None of this is legal advice, and we remain, gloriously, not your lawyer.*
