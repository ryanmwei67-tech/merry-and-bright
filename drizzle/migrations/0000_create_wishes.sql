CREATE TABLE public.wishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 1 AND 140),
  author text NOT NULL DEFAULT '' CHECK (char_length(author) <= 40),
  color text NOT NULL DEFAULT 'gold' CHECK (color IN ('red', 'gold', 'white', 'green')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX wishes_created_at_idx ON public.wishes (created_at DESC, id);
GRANT SELECT, INSERT ON public.wishes TO anon, authenticated;
GRANT ALL ON public.wishes TO service_role;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read wishes" ON public.wishes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can add a wish" ON public.wishes FOR INSERT TO anon, authenticated WITH CHECK (true);

INSERT INTO public.wishes (message, author, color) VALUES
  ('Peace, warmth and laughter for everyone I love.', 'Amara', 'gold'),
  ('May 2027 bring new adventures and good health.', 'Daniel', 'red'),
  ('A home full of light and a table full of friends.', 'Wanjiru', 'white'),
  ('More time with family, less time on screens.', 'Leo', 'green');