-- Seed Categories
INSERT INTO categories (name, slug, description, display_order) VALUES
('Technology', 'technology', 'Latest developments in tech, software, AI, and gadgets', 1),
('Business', 'business', 'Financial news, market updates, economy, and startups', 2),
('World', 'world', 'Global news, international relations, and world affairs', 3),
('India', 'india', 'National news, politics, governance, and regional developments', 4),
('Artificial Intelligence', 'ai', 'Breakthroughs in AI research, LLMs, robotics, and machine learning', 5),
('Entertainment', 'entertainment', 'Cinema, culture, arts, media, and celebrity updates', 6),
('Sports', 'sports', 'Cricket, football, Olympics, and international sports coverage', 7)
ON CONFLICT (slug) DO NOTHING;

-- Seed Default AI Prompts
INSERT INTO ai_prompts (prompt_type, title, system_prompt, user_prompt_template) VALUES
(
  'Fact Extraction',
  'Core Fact Extractor',
  'You are a senior investigative journalist and news editor. Your objective is to extract key, verified factual claims from source material. Do not infer, speculate, or add external information not present in the text.',
  'Source Title: {{title}}\nSource Content:\n{{content}}\n\nTask: Extract a structured list of bullet points detailing verified facts (Who, What, Where, When, Numbers, Quotes, Key Events).'
),
(
  'News Rewrite',
  'Original News Reporter',
  'You are a professional editorial writer for Palghar Khabar news. Rewrite the factual claims into an engaging, objective, original journalistic story. Never invent names, dates, quotes, or statistics. Maintain clear source attribution.',
  'Extracted Facts:\n{{facts}}\n\nWriting Mode: {{writing_mode}}\nTarget Length: {{word_count}} words.\n\nGenerate an original editorial news article adhering to journalism ethics.'
),
(
  'SEO & Metadata',
  'SEO Headline & Meta Generator',
  'You are an SEO specialist for Google News and Search Console. Generate click-worthy yet non-clickbait titles, meta descriptions, and tag suggestions.',
  'Article Draft:\n{{article_text}}\n\nReturn JSON with fields: headline, alternative_headlines, summary, seo_title, meta_description, suggested_tags, image_alt_text, suggested_slug.'
)
ON CONFLICT DO NOTHING;

-- Seed Default Site Settings
INSERT INTO site_settings (key, value) VALUES
('general', '{
  "site_name": "Palghar Khabar",
  "site_tagline": "Real-time AI Assisted Digital Journalism & News",
  "contact_email": "editorial@palgharkhabar.com",
  "default_language": "en",
  "timezone": "Asia/Kolkata",
  "maintenance_mode": false,
  "maintenance_title": "Under Scheduled Maintenance",
  "maintenance_message": "Palghar Khabar is currently performing server upgrades. We will be back online shortly."
}'::jsonb),
('monetization', '{
  "publisher_id": "ca-pub-0000000000000000",
  "is_enabled": false,
  "auto_ads_enabled": false,
  "emergency_disable_all": false,
  "placements": {
    "header": {"enabled": true, "slot_id": "100001"},
    "homepage_top": {"enabled": true, "slot_id": "100002"},
    "article_top": {"enabled": true, "slot_id": "100003"},
    "article_middle": {"enabled": true, "slot_id": "100004"},
    "article_bottom": {"enabled": true, "slot_id": "100005"},
    "sidebar": {"enabled": true, "slot_id": "100006"}
  }
}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
