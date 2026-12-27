-- Demo data for a LOCAL database: two made-up villas, a few bookings, and three logins with a public password.
-- `supabase start` and `supabase db reset` load it. It refuses to run anywhere but a local stack, because anyone
-- could sign in with these logins.
do $$
begin
  if current_setting('app.settings.jwt_secret', true) is distinct from 'super-secret-jwt-token-with-at-least-32-characters-long' then
    raise exception 'The demo data is only for a local database (see docs/setup.md).';
  end if;
end $$;

-- Logins: owner@example.com, manager@example.com, cleaner@example.com. Password for all three: open-villa-demo
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email, extensions.crypt('open-villa-demo', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
from (values
  ('00000000-0000-4000-a000-000000000001'::uuid, 'owner@example.com'),
  ('00000000-0000-4000-a000-000000000002'::uuid, 'manager@example.com'),
  ('00000000-0000-4000-a000-000000000003'::uuid, 'cleaner@example.com')) as u (id, email);
insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text, 'email', jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), now(), now(), now()
from auth.users where email like '%@example.com';
insert into public.profiles (id, full_name, role, language) values
  ('00000000-0000-4000-a000-000000000001', 'Ana Demo', 'owner', 'en'),
  ('00000000-0000-4000-a000-000000000002', 'Tomás Demo', 'manager', 'en'),
  ('00000000-0000-4000-a000-000000000003', 'Kim Demo', 'staff', 'en');

-- Slugs match apps/web/src/data/villas.ts. Checklist, guide and rates rows are created by triggers.
insert into public.properties (id, name, slug, kind, locality, color, sort) values
  ('00000000-0000-4000-b000-000000000001', 'Villa Alba', 'villa-alba', 'villa', 'Belmora', '#3f7d6b', 1),
  ('00000000-0000-4000-b000-000000000002', 'Casa Marea', 'casa-marea', 'villa', 'Port Serena', '#2f8f9d', 2);
insert into public.units (id, property_id, name, kind, capacity, bedrooms, sort) values
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-b000-000000000001', 'Villa Alba', 'whole_property', 10, 5, 1),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-b000-000000000002', 'Casa Marea', 'whole_property', 6, 3, 2);
update public.pricing set base_price = 320, weekend_price = 380, min_nights = 3, included_guests = 6, extra_guest_fee = 25, cleaning_fee = 140, direct_booking_enabled = true
  where property_id = '00000000-0000-4000-b000-000000000001';
update public.pricing set base_price = 190, weekend_price = 220, min_nights = 2, included_guests = 4, extra_guest_fee = 20, cleaning_fee = 90, direct_booking_enabled = true
  where property_id = '00000000-0000-4000-b000-000000000002';

update public.company_settings set legal_name = 'Casa Luma Demo', email = 'hello@example.com', address = '1 Example Street', city = 'Belmora', bank_details = 'Demo account, not a real one';
update public.email_settings set from_name = 'Casa Luma Villas', from_address = 'bookings@example.com', notify_language = 'en';

insert into public.guests (id, first_name, last_name, email, phone, language, nationality) values
  ('00000000-0000-4000-d000-000000000001', 'Maya', 'Example', 'maya@example.org', '+44 7700 900001', 'en', 'GBR'),
  ('00000000-0000-4000-d000-000000000002', 'Luc', 'Exemple', 'luc@example.org', '+33 1 99 00 00 02', 'fr', 'FRA'),
  ('00000000-0000-4000-d000-000000000003', 'Inés', 'Ejemplo', 'ines@example.org', '+34 600 000 003', 'es', 'ESP'),
  ('00000000-0000-4000-d000-000000000004', 'Jonas', 'Beispiel', 'jonas@example.org', '+49 30 000004', 'en', 'DEU');
insert into public.reservations (unit_id, guest_id, kind, status, source, check_in, check_out, adults, children, total_amount, title)
select u::uuid, g::uuid, k::public.reservation_kind, s::public.reservation_status, src::public.reservation_source, current_date + a, current_date + b, ad, ch, amt, ttl
from (values
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-d000-000000000001', 'booking', 'checked_out', 'airbnb', -12, -5, 6, 2, 2480, ''),
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-d000-000000000002', 'booking', 'checked_in', 'direct', -3, 0, 4, 0, 1220, ''),
  ('00000000-0000-4000-c000-000000000001', '00000000-0000-4000-d000-000000000003', 'booking', 'confirmed', 'direct', 2, 7, 8, 1, 1990, ''),
  ('00000000-0000-4000-c000-000000000001', null, 'block', 'confirmed', 'other', 12, 14, 1, 0, null, 'Pool maintenance'),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-d000-000000000004', 'booking', 'confirmed', 'airbnb', 0, 4, 2, 0, 850, ''),
  ('00000000-0000-4000-c000-000000000002', '00000000-0000-4000-d000-000000000001', 'booking', 'confirmed', 'phone', 6, 9, 3, 0, 680, '')
) as x (u, g, k, s, src, a, b, ad, ch, amt, ttl);

insert into public.issues (property_id, title, description, priority, status) values
  ('00000000-0000-4000-b000-000000000001', 'Porch light flickers', 'Second lamp from the door.', 'normal', 'open'),
  ('00000000-0000-4000-b000-000000000002', 'Slow drain in the terrace shower', '', 'low', 'open');
insert into public.transactions (kind, property_id, day, category, description, amount) values
  ('income', '00000000-0000-4000-b000-000000000001', current_date - 5, 'stay', 'Stay, Maya Example', 2480),
  ('expense', '00000000-0000-4000-b000-000000000001', current_date - 4, 'cleaning', 'Cleaning supplies', 62.4);

insert into public.chat_knowledge (title, body, sort) values
  ('Villa Alba', E'- Page: /villa-alba/ (Spanish: /es/villa-alba/).\n- Farmhouse near Belmora: 5 bedrooms, up to 10 guests, 4 bathrooms.\n- Private fenced pool (12 m), covered porch with a table for ten, barbecue, free parking. A car is needed.', 10),
  ('Casa Marea', E'- Page: /casa-marea/ (Spanish: /es/casa-marea/).\n- Town house in Port Serena: 3 double bedrooms, up to 6 guests, 2 bathrooms.\n- Roof terrace, no pool, beach 300 m away on foot. No private parking.', 20),
  ('Both houses', E'- Guests fill in an online check-in before they arrive.\n- Not here, so the owners must answer: pets, parties, early check-in, late check-out.', 30);
