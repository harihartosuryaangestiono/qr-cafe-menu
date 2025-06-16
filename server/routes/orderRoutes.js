const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.post('/', orderController.createOrder);
router.get('/', orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.get('/table/:tableNumber', orderController.getOrdersByTable);
router.patch('/:id/status', orderController.updateOrderStatus);

module.exports = router;

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;
    
    const order = await Order.findByPk(id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    order.paymentStatus = paymentStatus;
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