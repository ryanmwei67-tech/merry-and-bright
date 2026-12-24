DROP POLICY "Anyone can add a wish" ON public.wishes;

CREATE POLICY "Anyone can add a valid wish" ON public.wishes
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(btrim(message)) BETWEEN 1 AND 140
    AND char_length(author) <= 40
    AND color IN ('red', 'gold', 'white', 'green')
    AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute'
  );