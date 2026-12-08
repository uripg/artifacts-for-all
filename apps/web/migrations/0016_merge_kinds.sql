-- Diagram and media were folded into canvas (2026-12). Their pokkis were deleted; drop any rows left.
DELETE FROM pokki_edges WHERE child_id IN (SELECT id FROM pokkis WHERE type IN ('diagram', 'media'))
  OR parent_id IN (SELECT id FROM pokkis WHERE type IN ('diagram', 'media'));
DELETE FROM search_nodes WHERE pokki_id IN (SELECT id FROM pokkis WHERE type IN ('diagram', 'media'));
DELETE FROM pokkis WHERE type IN ('diagram', 'media');
DELETE FROM pokki_types WHERE base_type IN ('diagram', 'media');
