SELECT setval(
  pg_get_serial_sequence('public.categories', 'id'),
  COALESCE((SELECT MAX(id) FROM public.categories), 1),
  (SELECT COUNT(*) > 0 FROM public.categories)
);
--> statement-breakpoint
SELECT setval(
  pg_get_serial_sequence('public.products', 'id'),
  COALESCE((SELECT MAX(id) FROM public.products), 1),
  (SELECT COUNT(*) > 0 FROM public.products)
);
--> statement-breakpoint
SELECT setval(
  pg_get_serial_sequence('public.blogs', 'id'),
  COALESCE((SELECT MAX(id) FROM public.blogs), 1),
  (SELECT COUNT(*) > 0 FROM public.blogs)
);
--> statement-breakpoint
SELECT setval(
  pg_get_serial_sequence('public.testimonials', 'id'),
  COALESCE((SELECT MAX(id) FROM public.testimonials), 1),
  (SELECT COUNT(*) > 0 FROM public.testimonials)
);
--> statement-breakpoint
SELECT setval(
  pg_get_serial_sequence('public.homepage_settings', 'id'),
  COALESCE((SELECT MAX(id) FROM public.homepage_settings), 1),
  (SELECT COUNT(*) > 0 FROM public.homepage_settings)
);
--> statement-breakpoint
SELECT setval(
  pg_get_serial_sequence('public.users', 'id'),
  COALESCE((SELECT MAX(id) FROM public.users), 1),
  (SELECT COUNT(*) > 0 FROM public.users)
);
