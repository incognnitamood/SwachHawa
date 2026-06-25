-- Align business capability element_type and add process → capability supports links

UPDATE ea_elements
SET element_type = 'business_capability'
WHERE element_type = 'capability' AND layer = 'business';

INSERT INTO ea_relationships (source_id, target_id, relationship_type) VALUES
  ('e1000001-0001-4000-8000-000000000030', 'e1000001-0001-4000-8000-000000000020', 'supports'),
  ('e1000001-0001-4000-8000-000000000030', 'e1000001-0001-4000-8000-000000000021', 'supports'),
  ('e1000001-0001-4000-8000-000000000031', 'e1000001-0001-4000-8000-000000000023', 'supports'),
  ('e1000001-0001-4000-8000-000000000032', 'e1000001-0001-4000-8000-000000000022', 'supports'),
  ('e1000001-0001-4000-8000-000000000033', 'e1000001-0001-4000-8000-000000000024', 'supports');
