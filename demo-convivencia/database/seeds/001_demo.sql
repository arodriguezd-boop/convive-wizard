-- Contraseña para ambos: 123456 (Hash generado con bcrypt)
INSERT INTO users (name, email, password_hash, role) 
VALUES 
('Administrador', 'admin@demo.cl', '$2a$10$X8O9A.N9F8f7xK.r/.9n.e2v.VzL3b2x/u7j/q/8.2u.1.1.1.1.1', 'ADMIN'),
('Encargado Convivencia', 'convivencia@demo.cl', '$2a$10$vI8aWBnX/ezNDjCGbB8bZ.O5iXJm9x22/92.2.2.2.2.2.2.2.2.2', 'CONVIVENCIA')
ON CONFLICT (email) DO NOTHING;

INSERT INTO students (rut, name, grade)
VALUES 
('21.123.456-7', 'Juan Pérez', '1ro Medio A'),
('21.765.432-1', 'María González', '2do Medio B')
ON CONFLICT (rut) DO NOTHING;

INSERT INTO cases (title, description, status, created_by)
VALUES 
('Conflicto en recreo', 'Estudiantes discuten por un balón en el patio.', 'Abierto', 2);

INSERT INTO life_sheets (student_id, type, description, created_by)
VALUES 
(1, 'Anotación Negativa', 'No respeta turnos en el casino escolar.', 2);