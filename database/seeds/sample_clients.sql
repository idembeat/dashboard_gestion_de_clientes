BEGIN;

INSERT INTO clients (name, email, phone, company, notes) VALUES
('María García', 'maria.garcia@ejemplo.com', '+34 612 345 678', 'Tech Solutions S.L.', 'Cliente preferente'),
('Juan López', 'juan.lopez@ejemplo.com', '+34 623 456 789', 'Innovaciones Digitales', 'Interesado en nuevos servicios'),
('Ana Martínez', 'ana.martinez@ejemplo.com', '+34 634 567 890', 'Consultores Asociados', NULL),
('Pedro Sánchez', 'pedro.sanchez@ejemplo.com', '+34 645 678 901', 'Gestión Empresarial', 'Pendiente de respuesta'),
('Laura Rodríguez', 'laura.rodriguez@ejemplo.com', '+34 656 789 012', 'Servicios Integrales', 'Alta prioridad');

COMMIT;
