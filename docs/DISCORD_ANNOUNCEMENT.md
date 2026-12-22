# Discord Release Announcement — `aid-connector`

## Title
```text
aid-connector — AI Dungeon GraphQL SDK & Script Automation Client
```

## Body (< 2,000 chars)
```markdown
🔌 **aid-connector — AI Dungeon GraphQL SDK (MIT)**

The Node.js GraphQL client powering **aid-testlib** and **schemanix**, built for script creators and tooling authors who want to automate AI Dungeon scenarios, adventures, and Story Cards safely.

**Key Capabilities:**
• **Scenario & Script Deployment:** `createScenario()`, `updateScenario()`, and `updateScenarioScripts()` (`sharedLibrary`, `onInput`, `onModelContext`, `onOutput`).
• **Draft Play & Turn Execution:** `playAdventure(shortId, { viewPublished: false })` and `actionRequest()` (`do` / `say` / `story` / `continue`) for automated testing without public publishing.
• **Story Card CRUD:** Create, update, list, and delete Story Cards programmatically.
• **Built-In Publish Safety Guard:** `publishScenario()` is blocked by default unless explicitly unlocked (`allowPublish: true` / `--force`), preventing accidental public publishes or wasted daily moderation checks.

**Install:**
`npm i aid-connector`

🔗 **GitHub:** <https://github.com/viosca/aid-connector>
```
