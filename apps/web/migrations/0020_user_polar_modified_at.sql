-- When Polar last changed the user's personal subscription: older webhooks than this are ignored.
ALTER TABLE user ADD COLUMN polar_modified_at INTEGER;
