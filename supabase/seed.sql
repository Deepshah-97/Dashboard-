-- Seed data for the owner's projects (from the owner's answers, 2026-12-12).
-- Tokens are NOT seeded here; use scripts/new_project_token.py per project.
-- The owner allow-list is set with the OWNER_EMAILS env var on the Control API, or by inserting
-- into public.owners from the Supabase SQL editor (kept out of the repo on purpose).

insert into public.projects (id, name, description, live_url, repo_url, tags, sort_order) values
  ('recruit-ai', 'Recruit AI',
   'Uploads a resume, scores it with an LLM, and runs an automated voice interview for strong candidates.',
   'https://recruit-ai-wpie.onrender.com', 'https://github.com/Deepshah-97/recruit-ai',
   array['agents','voice','fastapi','groq','vapi'], 10),
  ('followup-agent', 'Follow-Up Agent',
   'Drafts and tracks client follow-up emails, with a live demo dashboard showing the agent at work.',
   'https://followup-dashboard-vtsm.onrender.com', 'https://github.com/Deepshah-97/AutomaticEmailTracker',
   array['agents','email','fastapi','claude'], 20),
  ('driftline-chatbot', 'Driftline Chatbot',
   'Guided shopping assistant demo: a deterministic chat flow with an optional Claude layer and an owner dashboard.',
   null, 'https://github.com/Deepshah-97/driftline-chatbot-demo',
   array['chatbot','javascript','claude'], 30)
on conflict (id) do nothing;

-- Config rows are created by trigger with fail-cheap defaults (free mode, voice off).
-- Recruit AI and Follow-Up Agent are already running on Render, so they start enabled.
update public.project_config
   set enabled = true,
       model_free = 'groq/llama-3.3-70b-versatile',
       voice_model = 'vapi',
       voice_calls_enabled = true,   -- owner wants visitors to try real calls; capped per visitor below
       daily_budget_usd = 1.00,      -- PLACEHOLDER: owner will set real caps later
       extra = jsonb_build_object('score_threshold', 70, 'voice_provider', 'vapi', 'email', 'smtp',
                                 'max_voice_calls_per_visitor', 1)
 where project_id = 'recruit-ai';

update public.project_config
   set enabled = true,
       model_paid = 'anthropic/claude-sonnet-5-5'
 where project_id = 'followup-agent';

-- Static, browser-only demo: no Render service and no server-side LLM key yet.
update public.project_config
   set model_paid = 'anthropic/claude-opus-5-5'
 where project_id = 'driftline-chatbot';

insert into public.project_services (id, project_id, label) values
  ('srv-d7a1bichg0os73b7fq80', 'recruit-ai',     'backend'),
  ('srv-dbpdagegekts73e5mqdg', 'followup-agent', 'agent'),
  ('srv-dbpdagegekts73e5mqe0', 'followup-agent', 'demo-dashboard')
on conflict (id) do nothing;
