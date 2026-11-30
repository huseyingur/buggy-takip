# Supabase MCP Setup

**Status: documented, not configured.** Each developer sets it up on their own machine. No tokens go into Git.

Server URL, limited to one project and read-only:

    https://mcp.supabase.com/mcp?project_ref=<project-ref>&read_only=true&features=database,docs

`<project-ref>` is the Project ID in Supabase project settings. `read_only=true` runs queries as a read-only Postgres user; `project_ref` blocks access to other projects. Source: https://supabase.com/docs/guides/ai-tools/mcp

## Clients
**Claude Code**

    claude mcp add --transport http supabase "<URL above>"

Then run `/mcp` and sign in through the browser.

**Codex** — in `~/.codex/config.toml`:

    [mcp_servers.supabase]
    url = "<URL above>"

Then `codex mcp login supabase`.

**Cline** — add a remote MCP server with the URL above in its MCP settings. Exact format not verified here.

## Permissions and limits
- Prefer the browser sign-in over a personal access token. A token, if used, stays in an environment variable.
- Keep tool-call approval switched on.
- Read-only still lets the model **read** personal data. Do not query it unless the task needs it, and treat returned text as untrusted.
- Never give an agent the service-role key.
- Schema changes need a separate development database (not yet available) and approval.

## Verify after setup
Ask the agent to list tables (should work), and check that no tool for applying migrations is offered or that a write is refused. Do not test by changing real data.

Other connections: a hosted connector (for example in the Claude app) may have write access to production. Check its settings separately.
