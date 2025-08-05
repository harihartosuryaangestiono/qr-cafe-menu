-- Drop triggers first
DROP TRIGGER IF EXISTS update_categories_updated_at ON "Categories";
DROP TRIGGER IF EXISTS update_menuitems_updated_at ON "MenuItems";
DROP TRIGGER IF EXISTS update_tables_updated_at ON "Tables";
DROP TRIGGER IF EXISTS update_orders_updated_at ON "Orders";
DROP TRIGGER IF EXISTS update_orderitems_updated_at ON "OrderItems";
DROP TRIGGER IF EXISTS update_users_updated_at ON "Users";
DROP TRIGGER IF EXISTS update_paymenttransactions_updated_at ON "PaymentTransactions";

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop tables in correct order (child tables first, then parent tables)
DROP TABLE IF EXISTS "PaymentTransactions" CASCADE;
DROP TABLE IF EXISTS "OrderItems" CASCADE;
DROP TABLE IF EXISTS "Orders" CASCADE;
DROP TABLE IF EXISTS "MenuItems" CASCADE;
DROP TABLE IF EXISTS "Tables" CASCADE;
DROP TABLE IF EXISTS "Users" CASCADE;
DROP TABLE IF EXISTS "Categories" CASCADE;

-- Drop indexes (optional, as they will be dropped with their tables)
DROP INDEX IF EXISTS "idx_payment_orderid";
DROP INDEX IF EXISTS "idx_payment_status";
DROP INDEX IF EXISTS "idx_orderitem_orderid";
DROP INDEX IF EXISTS "idx_orderitem_menuitemid";
DROP INDEX IF EXISTS "idx_order_tablenumber";
DROP INDEX IF EXISTS "idx_order_status";
DROP INDEX IF EXISTS "idx_order_createdat";
DROP INDEX IF EXISTS "idx_menuitem_category";
DROP INDEX IF EXISTS "idx_table_number";
DROP INDEX IF EXISTS "idx_table_status";
DROP INDEX IF EXISTS "idx_user_username";


-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Categories table first (referenced by MenuItems)
CREATE TABLE "Categories" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(50) NOT NULL UNIQUE,
  "displayName" VARCHAR(100) NOT NULL,
  "description" TEXT,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "Orders" 
ADD COLUMN "customerName" VARCHAR(255),
ADD COLUMN "customerPhone" VARCHAR(50);

-- Insert default categories
INSERT INTO "Categories" ("name", "displayName", "description") VALUES
('makanan', 'Makanan', 'Menu makanan utama'),
('minuman', 'Minuman', 'Berbagai jenis minuman'),
('dessert', 'Dessert', 'Makanan penutup'),
('snack', 'Snack', 'Makanan ringan');

CREATE TABLE "MenuItems" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(255) NOT NULL,
  "description" TEXT NOT NULL,
  "price" DECIMAL(10, 2) NOT NULL CHECK ("price" >= 0),
  "category" VARCHAR(50) NOT NULL CHECK ("category" IN ('makanan', 'minuman', 'dessert', 'snack', 'kopi', 'non-kopi')),
  "image" VARCHAR(255) NOT NULL,
  "isAvailable" BOOLEAN DEFAULT TRUE,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index untuk pencarian berdasarkan kategori
CREATE INDEX "idx_menuitem_category" ON "MenuItems" ("category");

CREATE TABLE "Tables" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "number" INTEGER NOT NULL UNIQUE,
  "capacity" INTEGER NOT NULL DEFAULT 4,
  "status" VARCHAR(20) NOT NULL CHECK ("status" IN ('available', 'occupied', 'reserved', 'maintenance')) DEFAULT 'available',
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index untuk pencarian berdasarkan nomor meja
CREATE INDEX "idx_table_number" ON "Tables" ("number");
-- Index untuk pencarian berdasarkan status
CREATE INDEX "idx_table_status" ON "Tables" ("status");

CREATE TABLE "Orders" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "tableNumber" INTEGER NOT NULL,
  "totalAmount" DECIMAL(10, 2) NOT NULL,
  "status" VARCHAR(20) NOT NULL CHECK ("status" IN ('pending', 'preparing', 'completed', 'cancelled')) DEFAULT 'pending',
  "paymentMethod" VARCHAR(20) NOT NULL CHECK ("paymentMethod" IN ('cash', 'online')),
  "paymentStatus" VARCHAR(20) NOT NULL CHECK ("paymentStatus" IN ('pending', 'paid')) DEFAULT 'pending',
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index untuk pencarian berdasarkan nomor meja
CREATE INDEX "idx_order_tablenumber" ON "Orders" ("tableNumber");
-- Index untuk pencarian berdasarkan status
CREATE INDEX "idx_order_status" ON "Orders" ("status");
-- Index untuk pencarian berdasarkan waktu pembuatan
CREATE INDEX "idx_order_createdat" ON "Orders" ("createdAt");

CREATE TABLE "OrderItems" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "OrderId" UUID NOT NULL REFERENCES "Orders" ("id") ON DELETE CASCADE,
  "MenuItemId" UUID NOT NULL REFERENCES "MenuItems" ("id") ON DELETE RESTRICT,
  "quantity" INTEGER NOT NULL CHECK ("quantity" > 0),
  "notes" VARCHAR(255),
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index untuk relasi dengan Order
CREATE INDEX "idx_orderitem_orderid" ON "OrderItems" ("OrderId");
-- Index untuk relasi dengan MenuItem
CREATE INDEX "idx_orderitem_menuitemid" ON "OrderItems" ("MenuItemId");

CREATE TABLE "Users" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "username" VARCHAR(50) NOT NULL UNIQUE,
  "password" VARCHAR(255) NOT NULL,
  "role" VARCHAR(20) NOT NULL CHECK ("role" IN ('admin', 'staff', 'cashier')),
  "isActive" BOOLEAN DEFAULT TRUE,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index untuk login
CREATE INDEX "idx_user_username" ON "Users" ("username");

CREATE TABLE "PaymentTransactions" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "OrderId" UUID NOT NULL REFERENCES "Orders" ("id") ON DELETE CASCADE,
  "amount" DECIMAL(10, 2) NOT NULL,
  "paymentMethod" VARCHAR(20) NOT NULL CHECK ("paymentMethod" IN ('cash', 'online')),
  "status" VARCHAR(20) NOT NULL CHECK ("status" IN ('pending', 'completed', 'failed', 'refunded')),
  "transactionReference" VARCHAR(255),
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index untuk relasi dengan Order
CREATE INDEX "idx_payment_orderid" ON "PaymentTransactions" ("OrderId");
-- Index untuk pencarian berdasarkan status
CREATE INDEX "idx_payment_status" ON "PaymentTransactions" ("status");

-- Create triggers for automatic updatedAt timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON "Categories" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_menuitems_updated_at BEFORE UPDATE ON "MenuItems" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tables_updated_at BEFORE UPDATE ON "Tables" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON "Orders" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orderitems_updated_at BEFORE UPDATE ON "OrderItems" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON "Users" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_paymenttransactions_updated_at BEFORE UPDATE ON "PaymentTransactions" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing
INSERT INTO "Users" ("username", "password", "role") VALUES
('admin', '$2b$10$example_hashed_password', 'admin'),
('cashier1', '$2b$10$example_hashed_password', 'cashier'),
('staff1', '$2b$10$example_hashed_password', 'staff');

INSERT INTO "Tables" ("number", "capacity") VALUES
(1, 4), (2, 6), (3, 2), (4, 8), (5, 4);

-- Tambahkan kategori kopi dan non-kopi
INSERT INTO "Categories" ("name", "displayName", "description") VALUES
('kopi', 'Kopi', 'Berbagai jenis kopi'),
('non-kopi', 'Non-Kopi', 'Minuman selain kopi');

-- Coffee Shop Menu Items
INSERT INTO "MenuItems" ("name", "description", "price", "category", "image") VALUES
-- Kopi
('Espresso', 'Kopi hitam kental dengan cita rasa yang kuat dan aroma yang harum', 18000, 'kopi', 'espresso.jpg'),
('Cappuccino', 'Espresso dengan tambahan steamed milk dan foam susu yang lembut', 25000, 'kopi', 'cappuccino.jpg'),
('Cafe Latte', 'Espresso dengan tambahan steamed milk yang lebih banyak dan sedikit foam', 28000, 'kopi', 'latte.jpg'),
('Caramel Macchiato', 'Espresso dengan vanilla syrup, steamed milk, dan caramel drizzle', 32000, 'kopi', 'caramel-macchiato.jpg'),
('Americano', 'Espresso dengan tambahan air panas', 20000, 'kopi', 'americano.jpg'),
('Mocha', 'Espresso dengan coklat, steamed milk, dan whipped cream', 30000, 'kopi', 'mocha.jpg'),
('Affogato', 'Espresso yang dituangkan di atas es krim vanilla', 35000, 'kopi', 'affogato.jpg'),

-- Non-Kopi
('Matcha Latte', 'Green tea powder dengan steamed milk', 30000, 'non-kopi', 'matcha-latte.jpg'),
('Hot Chocolate', 'Coklat panas dengan whipped cream', 28000, 'non-kopi', 'hot-chocolate.jpg'),
('Teh Tarik', 'Teh susu khas Malaysia yang creamy', 22000, 'non-kopi', 'teh-tarik.jpg'),
('Lemon Tea', 'Teh dengan perasan lemon segar', 20000, 'non-kopi', 'lemon-tea.jpg'),

-- Makanan
('Croissant', 'Pastry renyah berlapis dengan butter', 25000, 'makanan', 'croissant.jpg'),
('Sandwich Tuna', 'Roti gandum dengan isian tuna mayo, selada, dan tomat', 35000, 'makanan', 'tuna-sandwich.jpg'),
('Avocado Toast', 'Roti sourdough dengan alpukat, telur rebus, dan microgreens', 40000, 'makanan', 'avocado-toast.jpg'),
('Chicken Wrap', 'Tortilla dengan isian ayam panggang, sayuran, dan saus', 38000, 'makanan', 'chicken-wrap.jpg'),

-- Dessert
('Tiramisu', 'Dessert Italia dengan lapisan biskuit yang direndam kopi dan krim mascarpone', 35000, 'dessert', 'tiramisu.jpg'),
('Cheesecake', 'Kue keju creamy dengan lapisan graham cracker', 38000, 'dessert', 'cheesecake.jpg'),
('Chocolate Brownie', 'Brownies coklat yang lembut dengan vanilla ice cream', 32000, 'dessert', 'brownie.jpg'),
('Pancake', 'Pancake fluffy dengan maple syrup dan buah-buahan segar', 30000, 'dessert', 'pancake.jpg');