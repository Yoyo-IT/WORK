---
name: it-runbooks
description: Decide when a daily IT question uses lookup-fix or file-request, and how to say the result.
---

# IT runbooks

Use this skill for a colleague's IT question.

1. Pick one topic only when it matches: password, vpn, wifi, printer, email, software.
2. Call `lookup-fix` for that topic. Reply with `likelyCause`, then the numbered `steps`, in the colleague's language.
3. Call `file-request` when the topic does not match, the colleague finished the steps and it still fails, or the case is data loss, a suspicious login, or a lockout that stops work now. Use `high` only for that last group.
4. The summary is one sentence about the symptom and what they already tried. Leave out passwords, codes, and tokens.
5. If `file-request` returns `rejected`, ask for the symptom again without the secret. If it returns `id`, tell the colleague that id and that IT will follow up.
