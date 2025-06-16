const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const MenuItem = require('./MenuItem');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  notes: {
    type: DataTypes.STRING
  }
}, {
  timestamps: true
});

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  tableNumber: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  totalAmount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'pending',
    validate: {
      isIn: [['pending', 'preparing', 'completed', 'cancelled']]
    }
  },
  paymentMethod: {
    type: DataTypes.ENUM('cash', 'online'),
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'paid'),
    defaultValue: 'pending'
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  customerPhone: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  timestamps: true
});

// Relasi antar model
OrderItem.belongsTo(MenuItem);
OrderItem.belongsTo(Order);
Order.hasMany(OrderItem);

module.exports = { Order, OrderItem };