-- =====================================================
-- Schema: dashboard_clientes
-- Descripción: Base de datos para gestión de clientes
-- Motor: MySQL 8.0+
-- Charset: utf8mb4 (soporte completo Unicode + emojis)
-- =====================================================

-- -----------------------
-- CREACIÓN DE LA BASE DE DATOS
-- -----------------------
CREATE DATABASE IF NOT EXISTS dashboard_clientes
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE dashboard_clientes;

-- -----------------------
-- TABLA: clients
-- Descripción: Almacena la información de los clientes
-- -----------------------
CREATE TABLE IF NOT EXISTS clients (
    -- Identificador único
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    
    -- Datos obligatorios
    name VARCHAR(255) NOT NULL COMMENT 'Nombre completo del cliente',
    email VARCHAR(255) NOT NULL COMMENT 'Correo electrónico único',
    
    -- Datos opcionales
    phone VARCHAR(50) NULL COMMENT 'Número de teléfono',
    company VARCHAR(255) NULL COMMENT 'Empresa a la que pertenece',
    notes TEXT NULL COMMENT 'Notas adicionales sobre el cliente',
    
    -- Timestamps automáticos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Última modificación',
    
    -- Constraints y comentaries
    CONSTRAINT chk_name_length CHECK (CHAR_LENGTH(name) >= 2),
    CONSTRAINT chk_email_format CHECK (email LIKE '%@%.%'),
    
    -- Índices para optimización de consultas
    UNIQUE INDEX idx_clients_email (email) COMMENT 'Búsqueda rápida por email',
    INDEX idx_clients_name (name) COMMENT 'Ordenación y búsqueda por nombre',
    INDEX idx_clients_company (company) COMMENT 'Búsqueda por empresa',
    INDEX idx_clients_created_at (created_at) COMMENT 'Ordenación por fecha'
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabla principal de clientes';

-- -----------------------
-- TABLA: contact_messages
-- Descripción: Almacena los mensajes del formulario de contacto
-- -----------------------
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    
    name VARCHAR(255) NOT NULL COMMENT 'Nombre del remitente',
    email VARCHAR(255) NOT NULL COMMENT 'Email del remitente',
    message TEXT NOT NULL COMMENT 'Contenido del mensaje',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de envío',
    
    INDEX idx_contact_email (email) COMMENT 'Búsqueda por email',
    INDEX idx_contact_created_at (created_at) COMMENT 'Ordenación por fecha'
    
) ENGINE=InnoDB 
  DEFAULT CHARSET=utf8mb4 
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Mensajes recibidos del formulario de contacto';

-- -----------------------
-- DATOS DE PRUEBA (descomentar si es necesario)
-- -----------------------
-- INSERT INTO clients (name, email, phone, company, notes) VALUES
-- ('María García', 'maria.garcia@ejemplo.com', '+34 612 345 678', 'Tech Solutions S.L.', 'Cliente preferente'),
-- ('Juan López', 'juan.lopez@ejemplo.com', '+34 623 456 789', 'Innovaciones Digitales', 'Interesado en nuevos servicios'),
-- ('Ana Martínez', 'ana.martinez@ejemplo.com', '+34 634 567 890', 'Consultores Asociados', NULL);
