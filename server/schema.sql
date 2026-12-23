CREATE TABLE IF NOT EXISTS stockflow_products (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sku varchar(25) NOT NULL UNIQUE CHECK (length(trim(sku)) > 0),
  name varchar(70) NOT NULL CHECK (length(trim(name)) > 0),
  category varchar(40) NOT NULL CHECK (length(trim(category)) > 0),
  price numeric(9,2) NOT NULL CHECK (price BETWEEN 0 AND 9999999),
  quantity integer NOT NULL CHECK (quantity BETWEEN 0 AND 999999),
  version integer NOT NULL DEFAULT 1
);
