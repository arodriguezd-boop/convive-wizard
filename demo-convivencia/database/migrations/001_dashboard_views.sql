-- Vista simple para estadísticas del dashboard
CREATE OR REPLACE VIEW dashboard_stats AS
SELECT 
    (SELECT count(*) FROM cases WHERE status = 'Abierto') as open_cases,
    (SELECT count(*) FROM cases WHERE status = 'Cerrado') as closed_cases,
    (SELECT count(*) FROM students) as total_students;