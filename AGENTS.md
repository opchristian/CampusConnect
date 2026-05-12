<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Supabase queries

Before adding any column to a `.select()`, embed string, or TypeScript mapping for a table, **confirm the real column names** for that table (Supabase Dashboard → Table Editor / SQL schema, migrations in-repo, or an authoritative list from the project owner). Do **not** assume common names such as `slug`, `display_name`, `username`, or `category` on `profiles` or other tables unless they are verified to exist.
