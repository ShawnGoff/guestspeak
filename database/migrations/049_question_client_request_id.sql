-- Idempotency key for question submission. A phone that loses its connection
-- after the server saved a question cannot know it was saved; retrying with the
-- same key returns the original instead of posting (and charging) twice.
ALTER TABLE questions ADD COLUMN IF NOT EXISTS client_request_id UUID;
CREATE UNIQUE INDEX IF NOT EXISTS uq_questions_client_request_id
  ON questions (client_request_id) WHERE client_request_id IS NOT NULL;
