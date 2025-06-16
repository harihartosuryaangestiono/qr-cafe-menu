const { Order, OrderItem } = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { sequelize } = require('../config/database');

// Create new order
// Update createOrder untuk menyimpan data pelanggan
exports.createOrder = async (req, res) => {
  const t = await sequelize.transaction();
  
  try {
    const { tableNumber, items, totalAmount, paymentMethod, customerName, customerPhone } = req.body;
    
    // Create order
    const newOrder = await Order.create({
      tableNumber,
      totalAmount,
      paymentMethod,
      customerName,
      customerPhone
    }, { transaction: t });
    
    // Create order items
    const orderItems = await Promise.all(
      items.map(item => OrderItem.create({
        OrderId: newOrder.id,
        MenuItemId: item.menuItem,
        quantity: item.quantity,
        notes: item.notes || null
      }, { transaction: t }))
    );
    
    await t.commit();
    
    // Get complete order with items
    const savedOrder = await Order.findByPk(newOrder.id, {
      include: [{
        model: OrderItem,
        include: [MenuItem]
      }]
    });
    
    // Jika ada nomor telepon, kirim struk via WhatsApp (implementasi sebenarnya memerlukan integrasi WhatsApp API)
    if (customerPhone) {
      console.log(`Mengirim struk ke WhatsApp ${customerPhone}`);
      // Implementasi pengiriman WhatsApp akan ditambahkan nanti
    }
    
    res.status(201).json(savedOrder);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ message: error.message });
  }
};

// Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [{
        model: OrderItem,
        include: [MenuItem]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id, {
      include: [{
        model: OrderItem,
        include: [MenuItem]
      }]
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get orders by table number
exports.getOrdersByTable = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const orders = await Order.findAll({
      where: { tableNumber },
      include: [{
        model: OrderItem,
        include: [MenuItem]
      }],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const order = await Order.findByPk(id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    order.status = status;
    await order.save();
    
    const updatedOrder = await Order.findByPk(id, {
      include: [{
        model: OrderItem,
        include: [MenuItem]
      }]
    });
    
    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};