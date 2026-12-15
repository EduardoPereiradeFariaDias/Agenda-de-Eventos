-- Agenda de Eventos - FACET-SNP-310
-- Uso: mysql -u USUARIO -p < backend/schema.sql

CREATE DATABASE IF NOT EXISTS agenda_eventos
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agenda_eventos;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE,
  descricao VARCHAR(255) NULL
);

CREATE TABLE IF NOT EXISTS eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  data_evento DATE NOT NULL,
  capacidade INT NOT NULL,
  valor_ingresso DECIMAL(10,2) NOT NULL DEFAULT 0,
  cep CHAR(8) NOT NULL,
  cidade VARCHAR(100) NOT NULL,
  uf CHAR(2) NOT NULL,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  categoria_id INT NOT NULL,
  CONSTRAINT fk_eventos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);
