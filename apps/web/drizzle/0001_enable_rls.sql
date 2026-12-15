-- Supabase exposes every table in the public schema through its Data API (anon key) unless row level security is on.
-- With RLS on and no policies, that API sees nothing; this app connects as the database owner, which bypasses RLS.
ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "order_lines" ENABLE ROW LEVEL SECURITY;
