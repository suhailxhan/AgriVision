-- AgriSage MySQL 8.0 Schema & Complete Seed Data
-- Run with: mysql -u root -p < mysql/schema_and_seed.sql

CREATE DATABASE IF NOT EXISTS agrisage
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agrisage;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  display_name VARCHAR(100) NOT NULL,
  email VARCHAR(200) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL COMMENT 'Set BCrypt hash via registration/bootstrap script',
  role ENUM('farmer', 'agronomist', 'organic_grower') NOT NULL DEFAULT 'farmer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farms (
  id VARCHAR(64) PRIMARY KEY,
  owner_id VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  region VARCHAR(120) NOT NULL,
  size_value VARCHAR(32) NOT NULL,
  size_unit ENUM('acres', 'hectares') NOT NULL DEFAULT 'acres',
  soil_type VARCHAR(80) NOT NULL,
  language VARCHAR(40) NOT NULL DEFAULT 'English',
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_farms_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS farm_crops (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  farm_id VARCHAR(64) NOT NULL,
  crop_name VARCHAR(80) NOT NULL,
  stage VARCHAR(80) NOT NULL DEFAULT 'Vegetative Growth',
  area_allocated VARCHAR(32) DEFAULT NULL,
  UNIQUE KEY uq_farm_crop (farm_id, crop_name),
  CONSTRAINT fk_farm_crops_farm FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pesticides (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(100) NOT NULL,
  verified_status VARCHAR(120) NOT NULL,
  active_ingredient VARCHAR(140) NOT NULL,
  approved_crops_json JSON NOT NULL,
  target_pests_json JSON NOT NULL,
  registration_number VARCHAR(80) NOT NULL,
  source_name VARCHAR(160) NOT NULL,
  verification_date DATE NOT NULL,
  safety_summary TEXT NOT NULL,
  ppe_json JSON NOT NULL,
  phi_days INT NOT NULL,
  re_entry_hours INT NOT NULL,
  label_source_url VARCHAR(500) NOT NULL,
  image_url VARCHAR(500) NOT NULL
);

CREATE TABLE IF NOT EXISTS organic_practices (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL,
  read_time VARCHAR(40) NOT NULL,
  level VARCHAR(40) NOT NULL,
  summary TEXT NOT NULL,
  content MEDIUMTEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL
);

CREATE TABLE IF NOT EXISTS articles (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(100) NOT NULL,
  read_time VARCHAR(40) NOT NULL,
  author VARCHAR(140) NOT NULL,
  published_date DATE NOT NULL,
  summary TEXT NOT NULL,
  content MEDIUMTEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL
);

CREATE TABLE IF NOT EXISTS advisories (
  id VARCHAR(64) PRIMARY KEY,
  owner_id VARCHAR(64) NOT NULL,
  crop VARCHAR(80) NOT NULL,
  stage VARCHAR(80) DEFAULT NULL,
  symptoms TEXT NOT NULL,
  region VARCHAR(120) DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  summary TEXT NOT NULL,
  possible_causes_json JSON NOT NULL,
  non_chemical_steps_json JSON NOT NULL,
  pesticide_options_json JSON NOT NULL,
  safety_reminder VARCHAR(600) NOT NULL,
  source_metadata VARCHAR(300) NOT NULL,
  status ENUM('open', 'reviewed', 'archived') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_advisories_owner (owner_id),
  CONSTRAINT fk_advisories_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_items (
  id VARCHAR(64) PRIMARY KEY,
  owner_id VARCHAR(64) NOT NULL,
  item_type ENUM('organic', 'article', 'pesticide', 'advisory') NOT NULL,
  item_id VARCHAR(64) NOT NULL,
  title VARCHAR(200) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_owner_item (owner_id, item_type, item_id),
  CONSTRAINT fk_saved_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS learning_progress (
  id VARCHAR(64) PRIMARY KEY,
  owner_id VARCHAR(64) NOT NULL,
  item_type ENUM('organic', 'article') NOT NULL,
  item_id VARCHAR(64) NOT NULL,
  completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_owner_progress (owner_id, item_type, item_id),
  CONSTRAINT fk_progress_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS feedback_reports (
  id VARCHAR(64) PRIMARY KEY,
  owner_id VARCHAR(64) NOT NULL,
  target_type ENUM('advisory', 'pesticide', 'organic', 'article', 'general') NOT NULL,
  target_id VARCHAR(64) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('submitted', 'reviewed', 'resolved') NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_feedback_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- SEEDED DEMO ACCOUNTS (replace placeholder hashes before prod)
-- ============================================================
INSERT INTO users (id, display_name, email, password_hash, role) VALUES
  ('demo-farmer', 'Aarav Sharma', 'farmer.demo@agrisage.local', '$2a$10$REPLACE_WITH_BCRYPT_HASH_FOR_DEMO_FARMER', 'farmer'),
  ('demo-agronomist', 'Dr. Elena Vance', 'agronomist.demo@agrisage.local', '$2a$10$REPLACE_WITH_BCRYPT_HASH_FOR_DEMO_AGRONOMIST', 'agronomist'),
  ('demo-organic', 'Maya Patel', 'organic.demo@agrisage.local', '$2a$10$REPLACE_WITH_BCRYPT_HASH_FOR_DEMO_ORGANIC', 'organic_grower')
ON DUPLICATE KEY UPDATE display_name = VALUES(display_name);

INSERT INTO farms (id, owner_id, name, region, size_value, size_unit, soil_type, language, notifications_enabled) VALUES
  ('farm-farmer', 'demo-farmer', 'Green Valley Family Farm', 'Central Punjab / Zone II', '15', 'acres', 'Loamy Silt', 'English', TRUE),
  ('farm-agronomist', 'demo-agronomist', 'Riverbend Extension Cooperative', 'Salinas Valley / Zone 9b', '120', 'hectares', 'Clay Loam', 'English', TRUE),
  ('farm-organic', 'demo-organic', 'Sunridge Organic Homestead', 'Willamette Valley / Zone 8b', '8', 'acres', 'Alluvial', 'English', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO farm_crops (farm_id, crop_name, stage, area_allocated) VALUES
  ('farm-farmer', 'Tomatoes', 'Fruiting', '4 acres'),
  ('farm-farmer', 'Wheat', 'Grain Fill', '6 acres'),
  ('farm-farmer', 'Potatoes', 'Vegetative Growth', '3 acres'),
  ('farm-farmer', 'Cabbage', 'Seedling', '2 acres'),
  ('farm-agronomist', 'Citrus', 'Flowering', '40 ha'),
  ('farm-agronomist', 'Grapes', 'Veraison', '35 ha'),
  ('farm-agronomist', 'Leafy Greens', 'Pre-Harvest', '25 ha'),
  ('farm-agronomist', 'Peppers', 'Fruiting', '20 ha'),
  ('farm-organic', 'Brassicas', 'Vegetative Growth', '2 acres'),
  ('farm-organic', 'Berries', 'Flowering', '2 acres'),
  ('farm-organic', 'Carrots', 'Vegetative Growth', '2 acres'),
  ('farm-organic', 'Culinary Herbs', 'Pre-Harvest', '2 acres')
ON DUPLICATE KEY UPDATE stage = VALUES(stage);

-- Seeded Pesticide References
INSERT INTO pesticides (id, name, category, verified_status, active_ingredient, approved_crops_json, target_pests_json, registration_number, source_name, verification_date, safety_summary, ppe_json, phi_days, re_entry_hours, label_source_url, image_url) VALUES
  ('pest-1', 'Neem Oil Extract (Azadirachtin 0.15% EC)', 'Botanical / Organic Approved', 'Verified Organic Input', 'Azadirachtin', '["Tomatoes","Peppers","Cucurbits","Leafy Greens","Orchard Crops"]', '["Aphids","Whiteflies","Spider Mites","Thrips","Leaf Miners"]', 'REG-BIO-2024-881', 'National Organic Standards Board / EPA Exempt', '2026-01-15', 'Low mammalian toxicity. Apply in evening hours to protect foraging pollinators.', '["Gloves","Long-sleeved shirt","Eye protection"]', 0, 4, 'https://www.epa.gov/ingredients-used-pesticide-products/neem-oil-summary', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800'),
  ('pest-2', 'Bacillus thuringiensis (Bt subsp. kurstaki)', 'Biological Microbial', 'Certified Organic Compatible', 'Bacillus thuringiensis proteins', '["Brassicas","Corn","Fruit Trees","Tomatoes"]', '["Caterpillars","Loopers","Diamondback Moth","Tomato Hornworm"]', 'REG-BIO-2023-412', 'OMRI Listed Database', '2026-02-10', 'Targeted microbial input affecting only leaf-chewing lepidopteran larvae.', '["Dust mask / N95","Gloves","Eye protection"]', 0, 4, 'https://omri.org/mfor/bacillus-thuringiensis', 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800'),
  ('pest-3', 'Copper Hydroxide 54% DF', 'Fungicide / Bactericide', 'Restricted Organic / Conventional', 'Copper Hydroxide', '["Citrus","Tomatoes","Potatoes","Grapes","Pome Fruits"]', '["Bacterial Blight","Early & Late Blight","Downy Mildew","Anthracnose"]', 'REG-CONV-2022-993', 'State Agricultural Extension Service', '2026-01-20', 'Moderate eye/skin irritant. Avoid runoff near waterways and follow label rates strictly.', '["Chemical-resistant gloves","Protective eyewear","Respirator","Coveralls"]', 1, 24, 'https://www.npic.orst.edu/factsheets/coppergen.html', 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800'),
  ('pest-4', 'Spinosad 0.5% Bait / SC', 'Macro-Biological Derivative', 'OMRI Listed Organic (with conditions)', 'Spinosad (Spinosyn A and D)', '["Berries","Tree Fruits","Vegetables","Turf & Ornamentals"]', '["Thrips","Leafminers","Spotted Wing Drosophila","Fruit Flies","Colorado Potato Beetle"]', 'REG-BIO-2025-104', 'AgriSage Regulatory Verification Board', '2026-03-01', 'Toxic to bees while wet; apply only when bees are not actively foraging.', '["Gloves","Long trousers","Long-sleeved shirt"]', 3, 4, 'https://npic.orst.edu/factsheets/spinosadgen.html', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800'),
  ('pest-5', 'Wettable Sulfur 80% WDG', 'Mineral Fungicide / Miticide', 'Verified Organic (restrictions apply)', 'Elemental Sulfur', '["Grapes","Apples","Peppers","Strawberries","Squash"]', '["Powdery Mildew","Rust","Spider Mites"]', 'REG-MIN-2024-517', 'Regional Organic Certification Board', '2026-02-22', 'Do not apply within 30 days of petroleum oil sprays or during temperatures above 32C.', '["Goggles","Long sleeves","Gloves","Particulate mask"]', 1, 24, 'https://npic.orst.edu/factsheets/sulfurgen.html', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800'),
  ('pest-6', 'Potassium Salts of Fatty Acids (Insecticidal Soap)', 'Contact Botanical Soap', 'OMRI Listed Organic', 'Potassium salts of fatty acids', '["Tomatoes","Leafy Greens","Peppers","Herbs","Berries"]', '["Aphids","Mealybugs","Whiteflies","Scale Crawlers"]', 'REG-BIO-2025-219', 'OMRI Listed Database', '2026-03-10', 'Contact-only low-residue option. Always test on a few leaves first to avoid leaf burn.', '["Gloves","Eye protection"]', 0, 12, 'https://npic.orst.edu/factsheets/inssoaps.html', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Seeded Organic Practices
INSERT INTO organic_practices (id, title, category, read_time, level, summary, content, image_url) VALUES
  ('org-1', 'Hot Composting & Microbial Balance', 'Soil Health', '6 min read', 'Beginner', 'Master the carbon-to-nitrogen ratio, moisture levels, and turning schedules to create nutrient-rich humus in 4-6 weeks.', 'Composting transforms farm crop residues, manure, and green waste into rich organic humus. Aim for 30:1 brown-to-green ratio, 40-60% moisture, and turn every 5-7 days at 55-65C.', 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800'),
  ('org-2', 'Strategic Crop Rotation & Family Grouping', 'Crop Rotation', '8 min read', 'Intermediate', 'Break pest and soil-borne disease cycles by rotating plant families across a 4-year seasonal bed schedule.', 'Rotate Legumes (Year 1), Brassicas (Year 2), Solanaceae & Cucurbits (Year 3), and Root Crops & Alliums (Year 4) to restore nutrients and break pathogen cycles.', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800'),
  ('org-3', 'Biological Pest Management & Beneficial Habitats', 'Biological Control', '5 min read', 'Beginner', 'Attract ladybugs, lacewings, parasitic wasps, and hoverflies by planting diverse flowering hedgerows and beetle banks.', 'Interplant aromatic herbs among vulnerable vegetable rows, scout leaf undersides weekly, and use floating row covers on young brassicas and cucurbits.', 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800'),
  ('org-4', 'Advanced Mulching & Water Conservation', 'Water Management', '5 min read', 'Beginner', 'Reduce soil evaporation and suppress weed germination using organic straw, leaf mulch, or living cover crops.', 'Apply a 5-8 cm mulch layer keeping 2-3 cm clearance from stems, and pair with drip irrigation lines beneath the mulch.', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800'),
  ('org-5', 'Soil Testing & Natural pH Balancing', 'Soil Health', '7 min read', 'Intermediate', 'Interpret soil lab reports for NPK, organic matter, and pH before applying lime, sulfur, or compost amendments.', 'Collect 10-15 soil cores across a field block at 15 cm depth, test before applying amendments, and track soil organic matter year over year.', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800'),
  ('org-6', 'Integrated Pest Management (IPM) Field Scouting', 'Biological Control', '6 min read', 'Intermediate', 'Establish weekly scouting maps, economic thresholds, and escalation ladders before any spray decision.', 'Walk a W-shaped transect weekly, log pest and beneficial insect counts per 10 leaves, and prioritize cultural and mechanical steps first.', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800')
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Seeded Knowledge Hub Articles
INSERT INTO articles (id, title, category, read_time, author, published_date, summary, content, image_url) VALUES
  ('art-1', 'Understanding Pesticide Safety Labels and Pre-Harvest Intervals (PHI)', 'Safety Guidelines', '7 min read', 'Dr. Elena Vance, Senior Agronomist', '2026-02-14', 'A practical guide to decoding signal words, PPE symbols, Maximum Residue Limits (MRLs), and safe harvest timing.', 'Read signal words (Caution, Warning, Danger-Poison), Pre-Harvest Interval (PHI), and Re-Entry Interval (REI) on every registered container label.', 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=800'),
  ('art-2', 'Diagnosing Early Blight vs. Septoria Leaf Spot in Solanaceous Crops', 'Crop Pathology', '6 min read', 'Marcus Chen, Plant Pathologist', '2026-01-28', 'Visual identification guide and cultural prevention strategies for common fungal leaf blights in tomatoes and potatoes.', 'Compare concentric bullseye rings of Early Blight against small dark-bordered spots with gray centers of Septoria Leaf Spot.', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800'),
  ('art-3', 'Building Resilient Soil Microbiomes through Cover Cropping', 'Soil Science', '9 min read', 'Sarah Jenkins, Soil Scientist', '2026-03-05', 'How winter cover crops like crimson clover, hairy vetch, and cereal rye improve soil structure and nitrogen cycling.', 'Combine legumes for nitrogen fixation, grasses for fibrous root biomass, and deep-rooted brassicas to break compaction.', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800'),
  ('art-4', 'Protecting Bees and Pollinators During Crop Protection', 'Safety Guidelines', '5 min read', 'Dr. Elena Vance, Senior Agronomist', '2026-03-11', 'Timing treatments, choosing selective inputs, and maintaining pollinator forage strips alongside active crop fields.', 'Avoid spraying open blossoms, coordinate with beekeepers, apply during low-foraging evening hours, and maintain 10m unsprayed flowering margins.', 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&q=80&w=800'),
  ('art-5', 'Safe Storage, Transport, and Spill Response Checklist', 'Safety Guidelines', '6 min read', 'AgriSage Safety Team', '2026-03-18', 'Practical chemical cabinet setup, original-container rules, triple-rinsing guidance, and emergency exposure steps.', 'Store products in original labeled containers inside a locked, ventilated shed with an accessible emergency spill kit outside the door.', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&q=80&w=800'),
  ('art-6', 'Managing Aphids and Whiteflies Without Disrupting Natural Enemies', 'Crop Pathology', '6 min read', 'Marcus Chen, Plant Pathologist', '2026-03-22', 'Spotting sticky honeydew early, using yellow sticky traps for monitoring, and choosing low-impact botanical soaps.', 'Monitor early migrations with yellow sticky cards, rinse light colonies with water, and prioritize selective botanical soaps or neem oil.', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=800')
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Seeded Advisories
INSERT INTO advisories (id, owner_id, crop, stage, symptoms, region, notes, summary, possible_causes_json, non_chemical_steps_json, pesticide_options_json, safety_reminder, source_metadata, status) VALUES
  ('adv-farmer-1', 'demo-farmer', 'Tomatoes', 'Fruiting', 'Concentric dark brown spots on lower leaves with yellow halos.', 'Central Punjab / Zone II', 'Morning dew has persisted past 10am all week.', 'Symptoms strongly suggest Early Blight (Alternaria solani) alongside mild moisture stress.', '["Fungal spore spread from soil splash during humid weather","Irregular irrigation stressing lower foliage"]', '["Prune infected lower leaves up to 40cm","Add clean straw mulch under vines","Switch from overhead sprinklers to base drip irrigation"]', '[{"name":"Copper Hydroxide 54% DF","type":"Fungicide (Restricted Organic)","labelStatus":"Verify local registration and follow label instructions.","ppe":["Chemical-resistant gloves","Protective eyewear","Respirator"],"phiDays":1,"reEntryHours":24}]', 'Always read and follow the product label and consult a qualified local agricultural extension officer.', 'AgriSage Verified Seed Record (2026-02-20)', 'open'),
  ('adv-agro-1', 'demo-agronomist', 'Citrus', 'Flowering', 'Sticky honeydew residue and curled young shoots on outer canopy.', 'Salinas Valley / Zone 9b', 'Ant trails observed climbing trunks of block B.', 'Pattern indicates active aphid or soft scale colony protected by honeydew-farming ants.', '["Citrus aphid flush on tender spring growth","Soft brown scale reducing vigor"]', '["Band tree trunks to exclude ants","Release or protect lacewings and parasitic wasps","Spot-prune severely curled shoot tips"]', '[{"name":"Potassium Salts of Fatty Acids","type":"Contact Organic Soap","labelStatus":"OMRI listed contact treatment; verify open-blossom precautions.","ppe":["Gloves","Eye protection"],"phiDays":0,"reEntryHours":12}]', 'Always read and follow the product label and consult a qualified local agricultural extension officer.', 'AgriSage Verified Seed Record (2026-02-26)', 'reviewed'),
  ('adv-org-1', 'demo-organic', 'Brassicas', 'Vegetative Growth', 'Irregular ragged holes chewed across inner cabbage leaves with green frass.', 'Willamette Valley / Zone 8b', 'Small white butterflies active near beds at dusk.', 'Strong signs of imported cabbageworm or diamondback moth larvae feeding.', '["Pieris rapae (cabbageworm) larvae","Diamondback moth caterpillar flush"]', '["Install fine-mesh floating row covers","Hand-pick visible larvae during evening scouting","Interplant dill and sweet alyssum for parasitic wasps"]', '[{"name":"Bacillus thuringiensis (Bt subsp. kurstaki)","type":"Biological Microbial","labelStatus":"OMRI compatible targeted caterpillar control.","ppe":["Dust mask / N95","Gloves","Eye protection"],"phiDays":0,"reEntryHours":4}]', 'Always read and follow the product label and consult a qualified local agricultural extension officer.', 'AgriSage Verified Seed Record (2026-03-04)', 'open')
ON DUPLICATE KEY UPDATE summary = VALUES(summary);

-- Seeded Bookmarks, Progress & Feedback
INSERT INTO saved_items (id, owner_id, item_type, item_id, title) VALUES
  ('sav-f1', 'demo-farmer', 'organic', 'org-1', 'Hot Composting & Microbial Balance'),
  ('sav-f2', 'demo-farmer', 'article', 'art-1', 'Understanding Pesticide Safety Labels and Pre-Harvest Intervals (PHI)'),
  ('sav-a1', 'demo-agronomist', 'pesticide', 'pest-3', 'Copper Hydroxide 54% DF'),
  ('sav-o1', 'demo-organic', 'organic', 'org-2', 'Strategic Crop Rotation & Family Grouping')
ON DUPLICATE KEY UPDATE title = VALUES(title);

INSERT INTO learning_progress (id, owner_id, item_type, item_id) VALUES
  ('prog-f1', 'demo-farmer', 'organic', 'org-1'),
  ('prog-a1', 'demo-agronomist', 'article', 'art-1'),
  ('prog-a2', 'demo-agronomist', 'article', 'art-4'),
  ('prog-o1', 'demo-organic', 'organic', 'org-1'),
  ('prog-o2', 'demo-organic', 'organic', 'org-2')
ON DUPLICATE KEY UPDATE completed_at = VALUES(completed_at);

INSERT INTO feedback_reports (id, owner_id, target_type, target_id, message, status) VALUES
  ('fb-1', 'demo-agronomist', 'pesticide', 'pest-4', 'Recommend adding regional bee-buffer setback reminder for orchard flowering periods.', 'reviewed')
ON DUPLICATE KEY UPDATE message = VALUES(message);
