# Ace Chat for FastGPT

![Ace Chat](logo.png)

Ask Ace Chat a fresh text question in a FastGPT workflow using your Ace Data Cloud application key. This community tool calls `POST /aichat2/conversations`; the selected text model must be available to your application. [API contract](https://docs.acedata.cloud/openapi/aichat.json)

## Quick start

1. Install the plugin. Open [Applications](https://platform.acedata.cloud/console/applications), create an API key if you do not have one, and configure the raw key in the plugin secret field.
2. Select an available text model, enter a question or connect text from an earlier node, optionally enter an instruction, and enable **Confirm billable request**.
3. Run once. Use **Answer text** downstream; the other outputs provide the new conversation ID, terminal reason when reported, token usage when provided, and trace ID.

Each run sends one non-streaming request without an existing conversation ID and asks Ace Chat to skip previous conversation history and account memory. It does not continue or retrieve conversations; multi-turn use requires a separate per-user session binding. Ace Chat may still save the new conversation under the application account, and a shared application key can make it accessible to that account's operators. Empty unattended skill and MCP allowlists do not pre-authorize their write actions; built-in tools may still be available. Review your input and account access accordingly. [Privacy](https://github.com/AceDataCloud/AceChatFastGPT/blob/main/PRIVACY.md)

Ace Chat associates conversations with the actor represented by the application key, not automatically with each FastGPT end user. A shared key is not a per-user conversation boundary; this version does not accept existing conversation IDs.

The selected model and any applicable tools may consume credits. Stopping a FastGPT workflow or reaching the client timeout does not guarantee that an already submitted Ace Chat request stops; it may continue and consume credits. After a timeout or incomplete result, check the original application request or returned conversation ID before retrying. This version does not support streaming, attachments, cancellation, or paused tool flows.

## Development

Use Node.js 22+ and pnpm 10. Run `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm run type-check`, `pnpm run build`, `pnpm run check`, and `pnpm run pack`. Tests use fixtures and make no paid requests. [Apache 2.0 license](https://github.com/AceDataCloud/AceChatFastGPT/blob/main/LICENSE) · [Product artwork](https://cdn.acedata.cloud/uploads/plugin-ace-chat-f4ba480e7127d3000346.png)
