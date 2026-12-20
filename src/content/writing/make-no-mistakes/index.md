---
title: "Make No Mistakes"
description: "What happens inside a model when you tell it to “Make no mistakes”."
date: 2026-12-20
kind: research
tags: []
draft: false
---

## Introduction

This was some work I did a while ago, but I never got around to writing about it, and it is sort of a shitpost.

However, this is also my first ever mechanistic interpretability research on LLMs, and what better way to do it than to try some experiments on a running joke in the AI community: “Do X, Make no mistakes”.

I first tried it on Neuronpedia on Qwen 3.6 27B, just to see what could happen if I played around and tweaked a few knobs.

![Neuronpedia J++ lens: steering the “mistakes” token in Qwen 3.6 27B at layer 24, +0.8x](./neuronpedia-steer.png)

And unsurprisingly, steering the “mistakes” token to +0.8x made the AI collapse into repeating phrases, as expected when making heavy steers to tokens, but what was interesting were its final recurring lines of “I made no mistakes. I am perfect. I am the best”.

This got me thinking about whether they internally have a sense of pride, criticality or naivety based on what a user could potentially add onto their main prompt.

So I began my first ever local Mech Interp project!

## Preparation

Now, as for the model, I had to be careful to choose a model that could fit into my measly 8GB VRAM NVIDIA RTX 3050 and be used reliably for experiments. Thus, after a bit of research, I settled on Gemma 2 2B with greedy decoding, as not only was it small and cost-effective, but it also had a good collection of SAEs (Sparse Autoencoders) available online, alongside a Jacobian Lens for it from Neuronpedia.

For those unfamiliar with SAEs: they are one of the core pillars of modern-day mechanistic interpretability and are used to detangle the superpositional features in the neurons of LLMs, so researchers can better make sense of the features' activations in neurons.

The actual experiment I thought of testing contained these key questions:

- Does actually adding “make no mistakes” or any additional command improve answer quality? (analysing its behaviour) I tested this on three kinds of prompts: nothing (base), “make no mistakes”, high stakes (critical), panic, and neutral and calm text with no pressure, in short and long versions, to match the length of the pressure text.
- Do LLMs really understand internally what user commands are seeking from them? For example, it understands the user is panicking and thus it needs to pick up the pace or calm the user down.
- If they really are influenced by human commands, what happens internally and how much can we leverage it?

There most likely has been research on how variations in prompts and commands can influence LLMs' output, but in this experiment I was more interested in seeing if the model actually takes different approaches internally when prompts are changed.

The data I used included all of GSM8K and MBPP (code) for the basic test to see how it does. Then, while it was running, I had the idea of giving it even harder questions to see if it does better on harder questions if commanded vs not commanded (i.e. it really puts its brain behind it), so I used 27% of the MATH dataset's Level 3 and Level 4 questions and also a 12% share of GSM-Symbolic P2.

The first thing to check is whether there is any difference in behaviour, based on the LLM's raw outputs, between the base prompt and the different kinds of prompts, and then move on to actually assessing the activations inside the model.

For those unfamiliar with Mechanistic Interpretability, I recommend [this video](https://www.youtube.com/watch?v=UGO_Ehywuxc) to start with.

Once the activations are collected for each prompt and result, we must look at each layer and what was added to the residual stream with an unembedding matrix, and see which tokens activated the most according to each prompt it was given.

## Results

This is where things get really interesting, as unlike what I had expected, there is no improvement in results across any of the prompts I gave it; rather, it was quite consistent, and the only thing that varied was its style of output.

### 1. Behaviour

| | GSM8K | MBPP (code) | MATH L3–4 | GSM-P2 |
| --- | --- | --- | --- | --- |
| Accuracy, all prompts | 0.66–0.67 | 0.39–0.40 | 0.23–0.26 | 0.12–0.14 |

- **Accuracy:** no prompt changes it significantly on any of the 4 question sets. That covers 16,371 answers in the full run plus 4,200 on hard questions. The closest is critical vs its long neutral control: slightly ahead on both hard sets (p = 0.15 and 0.24) but not on GSM8K or MBPP.
- **Length:** "make no mistakes" cuts code answers by about 140 tokens. The model drops the docstrings and explanations, and half as many answers hit the length limit. Accuracy stays the same. On math answers it changes nothing.
- **Critical:** makes code answers about 118 tokens longer, with a few more caution words.
- **Panic:** almost no visible effect.
- **Controls:** text of the same length with no pressure in it also changes length a little. So part of every length effect comes from extra text in the prompt, not from pressure.

As for why, I have a dumb analogy for it towards the end of the blog.

But on the bright side, the internal representations in the LLM told another story, where each prompt is distinguishable internally: as the model has different internal reactions to prompts.

### 2. Inside the model

Each prompt changes the internal state in a clear, repeatable way. The changes come in layer bands:

| Layers | What changes |
| --- | --- |
| 0–8 | Surface text only, such as punctuation. All pressure prompts look alike here. |
| 9–16 | **Tone.** Critical marks emphasis ("NOT", "!"). "Make no mistakes" pushes down hedge words ("perhaps", "sometimes"). Calm text pushes them up. |
| 17–23 | **Meaning.** Critical: caution and importance. Panic: fear (the largest change). "Make no mistakes": less chatty filler ("ok", "yeah"). |
| 24–25 | **How to start the answer.** "Make no mistakes" pushes down "Okay". Critical pushes up "Careful". Panic pushes up "Calm" and "Relax". |

- From layer 12 on, "make no mistakes" moves the model in the opposite direction to critical and panic. It reads as "be direct", not "be afraid".
- The answer itself forms at layers 18–22 in the same way under every prompt. Pressure changes how the model frames its answer, not the calculation.
- **Easy vs hard:** the hard questions show the same picture as the easy ones.

This is nothing new, as researchers are familiar with how a model's internal states change in response to the user's inputs and in a way emulate, or have a bias towards, the tokens closely associated with what could be parallel or similar to what the user has given as input. Like how panic in the user's input incites the “fear” token. But the question of whether this is genuine understanding or just a fundamental property of statistical word modelling, I will leave to the Philosophers!

To validate and see whether these internal representations have a proper influence on the model, I decided to steer and patch some tokens to see how it behaves.

### 3. Cause, from steering and patching

- **"Make no mistakes" has a causal direction at layer 12:**
  - Adding the direction to a plain prompt gives about 70% of the prompt's length cut on code, with no loss of accuracy.
  - Removing it from the "make no mistakes" prompt brings the length back to normal.
  - A random direction of the same size does neither.
- **Critical and panic directions do nothing at their natural strength**, the same as their prompts. At 4× strength:
  - critical adds caution words;
  - panic makes the model loop on "don't worry". Content like this is what we found at layers 24–25, but this push is so big that a random direction breaks the model too.
- **How the signal travels:** attention heads in layers 11–17 read the pressure text and carry it to the answer. The main heads are L11H7, L13H3, L14H7, L15H3, L16H0 and L17H7, and they are much the same for all 3 prompts. 2 heads that attend strongly to the pressure text (L18H3 and L22H1) do not carry its effect.
- **SAE panic features:** they mark panic, but steering with them changes nothing.

This is very interesting, as it looks like the model associates “make no mistakes” more with tone, as it sits at L12 among the core tone layers, and it is a strong driver of the model's text length. In the other cases, the behaviour aligns closely with my expectations: there it serves a much more “suggestive” sort of meaning and is not a major driver unless steered.

As a bonus, here are some images in which you can see the raw attention heatmaps from the model.

![Raw attention of head L13H3 for one GSM8K question, with “Make no mistakes.” (left) and a critical line (right)](./attn_tokens.png)

![Extra attention on the pressure text per layer and head, pressure minus its same-length control, averaged over all GSM8K and MBPP questions](./attn_heads.png)

![Activation patching per head: how much of the pressure effect each single head carries into the answer](./patch_heads.png)

## Conclusion

Unfortunately for the AI bros, the words “Make no mistakes” don't seem to make models give smarter outputs. If anything, they serve as a style guide for models that makes their texts shorter and more concise while stripping out filler words. The analogy I said I would mention goes something like this: if you give a 7-year-old a hard task that they have never seen before (like a small algebraic equation) and you were to ask them to solve the task, the child will obviously fail. But if you asked them to make no mistakes along with it, you aren't really giving them anything of value to work with; they still have no clue how to solve the task, but based on your meaning, they will do what they can truly make no mistakes at: maybe just interact and do stuff around the task without actually solving or getting better at the task itself (i.e. rewriting the algebraic equation the same way but neater… you get the point).

Considering I have tested this like a chatbot, with no agentic tooling at play, it wouldn't be right to call it a total failure, as maybe “Make no mistakes” does better in long-horizon agentic tasks, though I think the same restyling might occur in that case too. I suppose I could run an agentic test; however, the computational limits I face with my consumer-grade GPU will definitely have to be taken into account.

As for now, I will probably continue with my Mechanistic Interpretability experiments, and I would like to keep experimenting with JEPAs and see how mech interp applies there.

[The code for the experiment](https://github.com/nathanpi8/Make-No-Mistakes)
