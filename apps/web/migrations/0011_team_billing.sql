-- The Polar subscription that pays for a workspace's seats (T-038).
ALTER TABLE workspaces ADD COLUMN polar_subscription_id TEXT;
