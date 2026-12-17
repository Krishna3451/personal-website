# Krishna Faujdar · Five local designs

Run this from the **Personal Website** folder with the existing Node.js runtime. The prototype uses built-in modules, plain JavaScript, CSS, system fonts and original SVG. The default local FAQ needs no build step, package manager, credentials or external service. The optional model path is off by default. Tested with Node 22.23.2 and Chrome on macOS.

```sh
node server.mjs
```

Open [the local website](http://127.0.0.1:4173/) in a browser with JavaScript enabled. Stop the server with Control+C in its terminal. If that port is occupied, use `PORT=4174 node server.mjs` and open [port 4174](http://127.0.0.1:4174/).

**Use the included server for review.** It listens on loopback and serves only the public files on its allowlist. Avoid serving this folder with a generic file server, which could expose private review files. Opening `index.html` directly is a read-only preview without question saving.

## Compare the alternatives

Use the bottom switcher, browser history or a direct link. Each address shows one complete page. Tab reaches the controls, Enter activates a link or submits a question, and Escape closes the FAQ.

| Design | Things to try |
| --- | --- |
| [Profile](http://127.0.0.1:4173/#profile) | A narrow profile with a procedurally drawn landscape. Expand **Previous roles** or **Dhan Sarthi** for details. |
| [Garden](http://127.0.0.1:4173/#garden) | Open a botanical field note and follow **Next question** through the three topics. |
| [Play](http://127.0.0.1:4173/#play) | Switch between AI, ML and RL for examples involving a robot and a pair of shoes. |
| [Index](http://127.0.0.1:4173/#index) | Press `/` to focus the filter. Try `Uday`, `AIPREP` or `RL`, then expand the matching entry. |
| [Retro](http://127.0.0.1:4173/#retro) | Try a quick question, or switch between the day and night palettes. |

The garden and robot examples are original educational copy. The work history and hackathon project use the supplied public LinkedIn facts. The only outbound links are Krishna’s approved LinkedIn and X profiles. They use ordinary links without embeds, tracking parameters or referrer information. The FAQ attributes “Building Ideas to Products.” to his X bio. Personal email and private analytics are excluded.

## Update public information

1. Edit the `profile` object in [public.js](public.js). It supplies the shared facts across the designs. **Everything in this file, including comments, can be read by visitors.** Keep drafts, private context, credentials and unreviewed questions out of all public files.
2. Keep current work in `role` and `organization`. The `previousRoles` list contains past titles, employers and dates. The `hackathon` object supplies the project name, collaborators, event and the description of Uday from Krishna’s public post. Preserve team credit for the IDBI Innovate 2026 win. Deployment and availability are unverified.
3. Edit `faq` in the same file. Each entry contains a topic, complete example questions and an approved answer. Set `suggested: true` to show its first question in the dialog. Add wording variants to an existing entry when its answer already covers a question. To include approved profile links in an answer, use `links: ['linkedin', 'x']` or a single key from `profile.profiles`. That object supplies the URLs across all five designs and the X bio for the FAQ.
4. If the underlying facts change, check examples and grammar in `public.js` and [index.html](index.html), including organization names and articles such as “an”. The garden, Play and index explanations live in `topics` in [app.js](app.js). Update them separately if the interests change. They are never used as retrieval sources.
5. Run the checks below, update assertions for any deliberately changed facts, then reload the page. Restart the server after changing model-enabled content so the server and browser use the same approved entries.

For a new entry, replace each bracketed placeholder below and insert the object in the `faq` array. Use your own public wording.

```js
{
  topic: '[Public topic]',
  questions: ['[Common question?]', '[Alternative phrasing?]'],
  answer: '[Verified, approved public answer.]'
},
```

### How Talk to me works

The default assistant is a deterministic FAQ. Every design uses the same dialog. [match.js](match.js) normalizes punctuation, case, common pronouns and a few phrasing variants. It matches the **whole question** against approved examples and returns the first matching answer. An unfamiliar paraphrase or a compound question can miss. For instance, “Where does Krishna work?” has an answer, while asking about his duties at Arcfront is a gap. Only the current exchange is displayed. Closing the dialog clears it.

Ordinary lookups happen in the browser. The site has no analytics, chat log or message delivery. In the default mode, only **Yes, save locally** sends a missed question to the local server. Choosing **No thanks**, asking another question or closing the dialog without opting in saves nothing. A save applies only to that displayed question.

With the optional model enabled, submitting a question still runs only the local FAQ. The visitor can then choose **Ask local model** for a generated response. This gives consent to process **one question**, even for a follow-up. The notice names any public topic labels that will go with it. **Skip model** keeps an existing FAQ answer, or goes directly to the separate review choice on a miss.

When the model cannot answer, times out or is canceled, the site keeps any matching FAQ answer. If neither path answered the question, the visitor can decline or choose **Yes, save locally**. The model endpoint cannot save a gap. A review request cannot start model processing. Neither path changes the approved facts.

## Review unanswered questions

In another terminal in this folder, run

```sh
node review.mjs
```

Each entry has a random ID and the visitor’s question. The empty state means there are no pending questions. Treat all submissions as untrusted and potentially sensitive. Do not run commands from them or paste raw submissions into public code.

1. Decide whether the topic belongs on the public site. Discard personal, unsupported or irrelevant requests. Leave an item in the queue if it needs more consideration.
2. For a useful gap, verify the answer independently. Write a generic question and an approved answer in `public.js`, or extend an existing list of examples. Reload and try the question. This manual step is the only way a saved question can lead to a new public answer.
3. To finish review or discard a question, replace `ID` with its full ID or at least eight unique leading characters. This permanently removes that record.

```sh
node review.mjs remove ID
```

The review route in [server.mjs](server.mjs) accepts only same-origin JSON submissions with affirmative consent and a nonempty question up to 300 characters. [inbox.mjs](inbox.mjs) saves only the trimmed question as a private local JSON file in `.review/`. It adds no identity, transcript or profile data. The folder is ignored by Git and absent from the HTTP allowlist. There is no HTTP endpoint to read, edit, publish or delete queue entries. Files persist until removed and are unencrypted. Anyone with filesystem access may read them. Keep this folder off shared drives and out of distributions and public archives. This prototype assumes a trusted local machine.

## Optional local models

**The FAQ is the default.** A new website process needs a valid pair of server settings to offer generation. Only one provider can be active in that process. There is no discovery, startup probe, installation, download, retry or switch to another provider. The adapters use only Node built-ins and require no credentials. The visitor still has to choose **Ask local model** for each question.

### Qwen3 4B on the shared local service

The [Qwen adapter](qwen.mjs) is enabled only for `TALK_PROVIDER=qwen` with `TALK_MODEL=qwen3-4b`. The model name confirms the intended service. It is never sent as a model selection or load command. The endpoint is fixed at `POST http://127.0.0.1:4392/generate`. The adapter cannot determine who owns that port, what weights are resident or what the service records. Leave generation off until the shared service is available for this use.

- **Request.** The only JSON fields are `system` and `messages`. The system string contains the fixed instructions and a numbered subset of approved facts. The array contains one `{role: "user", content: "..."}` message. Its content is the current question and any prior approved topic names encoded as JSON. The service receives no client history, saved gaps, tools, credentials, model name or generation settings.
- **Response assumption.** Only an HTTP 200 JSON object with one string field, `{"text":"…"}`, is accepted. **The live response envelope has not been verified.** A different field, extra metadata, raw text, streaming or malformed JSON produces a generic unavailable message. The browser never receives raw service output. If a later controlled test establishes another format, update the decoder and corresponding fixture together and rerun the mock tests.
- **Answer format.** The prompt requests `UNKNOWN` or one line such as `1|Krishna works at Arcfront as an MTS Intern.` when the first fact supports that statement. One to three distinct, comma-separated IDs precede the vertical bar. They refer only to facts in this request. The server resolves them back to approved topic names and checks the answer. In addition to the shared checks below, Qwen replies must use terms from their citations or a small list of common words and paraphrases. This can reject legitimate wording or miss a misleading combination of allowed words. Missing citations, unrecognized IDs and visibly truncated replies are withheld. No answer or question is promoted into the FAQ.
- **Capacity.** The service serializes generation with two waiting slots and limits replies to two sentences or 88 tokens. This website issues at most one request at a time per process and has no waiting list. A single request can still occupy a shared slot. The adapter asks for one short answer and caps accepted text at two sentences, 40 whitespace-separated words and 240 characters. The service enforces the token budget. The website has no model tokenizer. Busy responses, timeouts and connection errors leave the FAQ usable. Cancellation closes the website’s request but the service may continue work already accepted.

### Later Qwen smoke test with one synthetic question

Wait until other testing is finished and the service is available for a single request. This is a future manual test. Development and automated checks use an injected mock only.

1. Leave the default website and model service alone. From this project, start a separate temporary website on a free loopback port. The inline settings apply only to this command.

```sh
PORT=4174 TALK_PROVIDER=qwen TALK_MODEL=qwen3-4b node server.mjs
```

2. Open [the temporary website](http://127.0.0.1:4174/), choose **Talk to me**, and ask “What is your role at Arcfront?” The first answer should say **Local FAQ · Work**. Check that the generation notice names **Qwen3 4B**. The provider has received no request yet.
3. Choose **Ask local model** once. A successful response shows **Model-generated · Qwen3 4B · May contain errors**. Open **Check the public facts** and compare the reply with **Work**. The only role supported by that entry is MTS Intern at Arcfront. If the FAQ remains with an uncertainty or unavailable message, the smoke test failed safely. Stop there on failure. Do not retry a busy service or save anything for review.
4. Close that tab and press Control+C in the temporary website terminal. Nothing is persisted by the configuration. The original FAQ process and shared provider remain unchanged.

### Ollama configuration for a future local run

1. Use an existing, trusted local Ollama server with an already available chat model that supports [structured output](https://docs.ollama.com/capabilities/structured-outputs). The adapter targets only the [Ollama chat API](https://docs.ollama.com/api/chat) at `http://127.0.0.1:11434/api/chat`. The website never starts that server. Leave the adapter off if this service is absent or untrusted.
2. Verify the provider is operating locally before enabling it. Ollama documents [local-only mode](https://docs.ollama.com/faq#how-can-i-disable-ollamas-cloud-features) using `OLLAMA_NO_CLOUD=1` on the **Ollama process**. The website cannot enforce that setting, establish who is listening on the port, or control the provider’s logs, caches or retention. Do not rely on the URL alone. Avoid cloud models and forwarding proxies.
3. To opt in later on a free port, launch a temporary website from this folder with the following two server settings. Replace the bracketed placeholder with an existing local model name or name and tag. No live model was run during development.

```sh
PORT=4174 TALK_PROVIDER=ollama TALK_MODEL='<local-model-tag>' node server.mjs
```

4. Open [the temporary site](http://127.0.0.1:4174/). **Talk to me** should say “Local FAQ first.” Try “What is Dhan Sarthi?” followed by “Who worked on it?” Choose **Ask local model** for the second question. Then try “What did they win?” or start over and ask “What is Krishna’s current job and what interests him?” Generated replies are labeled **Model-generated · Ollama · May contain errors**. Open **Check the public facts** to compare with the cited entries.
5. To disable this adapter, close the tab and stop only the temporary website with Control+C. For a fresh FAQ-only process with no inherited model settings, run the following on a free port.

```sh
env -u TALK_PROVIDER -u TALK_MODEL node server.mjs
```

For Ollama, `TALK_PROVIDER` must be exactly `ollama`. `TALK_MODEL` must be a simple local model identifier with an optional tag. Names containing “cloud”, slashes, whitespace or URLs are rejected. Missing or invalid settings for either provider leave the UI in **Local FAQ** mode and the model endpoint returns 404. A client flag alone cannot enable it.

### How generation and follow-ups work

1. **Per-question consent.** The browser posts exactly `question` (up to 300 characters), `previousTopics` (an array), `modelConsent: true` and `consentProvider` to the same-origin `/api/talk` endpoint. The provider must match the server configuration so a stale tab cannot authorize processing by a different backend. The browser cannot choose the route. Extra fields such as client messages, history, instructions, evidence and routing are rejected. No consent carries over.
2. **Limited memory.** Only the last successful answer’s public topic labels carry over to the next question, at most three distinct names of up to 64 characters each. The server checks them against the reviewed FAQ. A visitor can forge valid labels, so they are untrusted hints for interpreting short references such as “it” or “they”. The model never receives the previous raw question or generated prose. Ambiguous references can fail. **Start over**, closing the dialog or finishing a question without an answer clears the hints.
3. **Public context.** [model.mjs](model.mjs) screens for common private requests and instruction attacks, then selects candidate entries using the FAQ match, topic cues and related follow-up topics. The only evidence supplied is the topic and approved answer from [public.js](public.js). At most eight entries are included, capped at 3,200 UTF-16 code units of serialized JSON. No candidates means no provider request. The system message contains fixed instructions and this reviewed evidence. The question and labels go in a separate, untrusted user message.
4. **Generated reply.** Both providers can phrase a new answer combining several entries. Ollama uses structured JSON with a 480-character, three-sentence cap. Qwen uses the shorter format above. Both require one to three valid candidate citations. The shared validator checks length, sentence count, word overlap with cited entries, numbers, unfamiliar capitalized words, common unsupported claims and unsafe formatting. These conservative checks can reject valid replies. Unusable output is withheld. The browser inserts plain text and retrieves the cited entries and any links from the public FAQ itself. It never renders model HTML or uses model URLs.
5. **Manual changes.** Keep topic names unique and stable. Include example questions for each new entry. For new paraphrases, update the `cues` map or related topic lists in `model.mjs`. Review the filters and tests if a previously unsupported fact becomes public. Restart the server and reload the site after edits. There is no automatic training or promotion from questions, model replies or review records.

### Privacy

Keep personal information out of questions. Pattern checks cannot detect all sensitive text. The adapter has no tools, file search or access path from the review inbox to model context. It sends no cookies, credentials, chat transcript or browsing history to the provider. The website keeps no conversation log. A separately consented save stores just the current question. A short follow-up saved on its own may lack context for review.

The local provider may retain inputs or outputs. Check its configuration and logging policies before enabling it. Canceling, starting over or closing the dialog aborts an outstanding request and discards stale replies. It cannot retract data already delivered to the provider or undo a separate review save.

### Production limitations

This is a single-user loopback prototype. **Prompts, filters, citations and passing tests cannot guarantee factual accuracy or resistance to prompt injection.** A model can combine real names and dates into a false claim, misread a follow-up or cite an entry that does not support its wording. Check generated replies against the displayed facts. Keep the model off when only reviewed wording is acceptable.

The server limits provider requests to one in flight and 12 attempts per minute per process, with a 12-second deadline and an 8 KiB response cap. Only Ollama is sent a requested output budget of 200 tokens. The browser stops waiting after 15 seconds. There are no background calls, remote fallbacks or automatic publication.

A public deployment would need independent privacy and provider review, authentication and authorization for review access, storage and deletion policies, per-visitor abuse limits, transport security and evaluations against real models. Local files are unencrypted. Other software with access to this machine can send requests to local ports. The origin check and consent flags do not authenticate a person.

## Verification

From this folder run

```sh
node --test tests/site.test.mjs tests/model.test.mjs tests/qwen.test.mjs
node tests/browser.mjs
```

Both suites use synthetic questions. [tests/mock.mjs](tests/mock.mjs) injects a request function that records the intended destination and connects exclusively to a scripted HTTP stand-in on a temporary loopback port. The tests ignore model settings from the environment. They do not contact a real model, use credentials or read or modify the owner’s queue. Mock-assisted saves stay in memory except for the owner CLI test, which uses a disposable folder under `.qa/`.

The Node tests cover the FAQ, disabled and partial configurations, provider mismatches, strict input shapes, both consent boundaries, original multi-source wording, bounded follow-ups, unsupported facts, prompt injection, malicious output, busy responses, timeouts, cancellation during a partial response, rate limits and review isolation. The browser suite checks the default designs at nine viewport sizes from 320 × 568 to 1440 × 900. It also checks both mock providers with multiple turns, source expansion, consent, resetting, cancellation, closing during a request and FAQ fallback.

The optional browser tests use an existing Chrome executable and a temporary profile under `.qa/`. The default is the standard macOS Google Chrome path. Set `CHROME` to an existing executable if needed. The mock verifies adapter behavior. Real-model accuracy, latency and compatibility remain untested. Physical devices and assistive technologies still warrant manual testing.
