require('dotenv').config();
const mongoose = require('mongoose');
const { sequelize } = require('../config/database');

// Import MongoDB models
const MongoMenuItem = require('../models/mongodb/MenuItem');
const MongoOrder = require('../models/mongodb/Order');

// Import PostgreSQL models
const PgMenuItem = require('../models/MenuItem');
const { Order: PgOrder, OrderItem: PgOrderItem } = require('../models/Order');

// Connect to MongoDB
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Migrate menu items
const migrateMenuItems = async () => {
  try {
    const menuItems = await MongoMenuItem.find({});
    console.log(`Found ${menuItems.length} menu items in MongoDB`);
    
    for (const item of menuItems) {
      await PgMenuItem.create({
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        image: item.image,
        isAvailable: item.isAvailable
      });
    }
    
    console.log('Menu items migration completed');
  } catch (error) {
    console.error('Error migrating menu items:', error);
  }
};

// Migrate orders
const migrateOrders = async () => {
  try {
    const orders = await MongoOrder.find({}).populate('items.menuItem');
    console.log(`Found ${orders.length} orders in MongoDB`);
    
    for (const order of orders) {
      // Find corresponding menu items in PostgreSQL
      const menuItemsMap = new Map();
      
      for (const item of order.items) {
        const mongoMenuItemName = item.menuItem.name;
        const pgMenuItem = await PgMenuItem.findOne({ where: { name: mongoMenuItemName } });
        
        if (pgMenuItem) {
          menuItemsMap.set(item._id.toString(), pgMenuItem.id);
        }
      }
      
      // Create order in PostgreSQL
      const pgOrder = await PgOrder.create({
        tableNumber: order.tableNumber,
        totalAmount: order.totalAmount,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      });
      
      // Create order items
      for (const item of order.items) {
        const pgMenuItemId = menuItemsMap.get(item._id.toString());
        
        if (pgMenuItemId) {
          await PgOrderItem.create({
            OrderId: pgOrder.id,
            MenuItemId: pgMenuItemId,
            quantity: item.quantity,
            notes: item.notes || null
          });
        }
      }
    }
    
    console.log('Orders migration completed');
  } catch (error) {
    console.error('Error migrating orders:', error);
  }
};

// Run migration
const runMigration = async () => {
  try {
    // Connect to both databases
    await connectMongoDB();
    await sequelize.authenticate();
    
    // Sync PostgreSQL models
    await sequelize.sync({ force: true });
    
    // Run migrations
    await migrateMenuItems();
    await migrateOrders();
    
    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

runMigration();