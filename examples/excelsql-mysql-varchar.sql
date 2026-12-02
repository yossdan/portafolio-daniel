-- Ejemplo ficticio de ExcelSQL · MySQL
CREATE TABLE clientes (
  id INTEGER AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  ciudad VARCHAR(120),
  activo BOOLEAN NOT NULL
);

CREATE TABLE pedidos (
  id INTEGER AUTO_INCREMENT PRIMARY KEY,
  cliente_id INTEGER NOT NULL,
  total DECIMAL(10,2),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

INSERT INTO clientes (id, nombre, ciudad, activo) VALUES
  (1, 'Cliente A', 'Mérida', TRUE),
  (2, 'Cliente B', 'Campeche', TRUE),
  (3, 'Cliente C', 'Valladolid', FALSE);

INSERT INTO pedidos (id, cliente_id, total) VALUES
  (1, 1, 1499.99),
  (2, 2, 850.00);
