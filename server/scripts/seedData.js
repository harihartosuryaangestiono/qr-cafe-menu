const { sequelize } = require('../config/database');
const MenuItem = require('../models/MenuItem');
const { Order, OrderItem } = require('../models/Order');

const seedDatabase = async () => {
  try {
    // Hapus data lama
    await sequelize.sync({ force: true });
    
    // Seed Menu Items
    const menuItems = await MenuItem.bulkCreate([
      // Kopi
      {
        name: 'Espresso',
        description: 'Kopi hitam kental dengan cita rasa yang kuat dan aroma yang harum',
        price: 18000,
        category: 'kopi',
        image: 'espresso.jpg'
      },
      {
        name: 'Cappuccino',
        description: 'Espresso dengan tambahan steamed milk dan foam susu yang lembut',
        price: 25000,
        category: 'kopi',
        image: 'cappuccino.jpg'
      },
      {
        name: 'Cafe Latte',
        description: 'Espresso dengan tambahan steamed milk yang lebih banyak dan sedikit foam',
        price: 28000,
        category: 'kopi',
        image: 'latte.jpg'
      },
      {
        name: 'Caramel Macchiato',
        description: 'Espresso dengan vanilla syrup, steamed milk, dan caramel drizzle',
        price: 32000,
        category: 'kopi',
        image: 'caramel-macchiato.jpg'
      },
      {
        name: 'Americano',
        description: 'Espresso dengan tambahan air panas',
        price: 20000,
        category: 'kopi',
        image: 'americano.jpg'
      },
      {
        name: 'Mocha',
        description: 'Espresso dengan coklat, steamed milk, dan whipped cream',
        price: 30000,
        category: 'kopi',
        image: 'mocha.jpg'
      },
      {
        name: 'Affogato',
        description: 'Espresso yang dituangkan di atas es krim vanilla',
        price: 35000,
        category: 'kopi',
        image: 'affogato.jpg'
      },
      
      // Non-Kopi
      {
        name: 'Matcha Latte',
        description: 'Green tea powder dengan steamed milk',
        price: 30000,
        category: 'non-kopi',
        image: 'matcha-latte.jpg'
      },
      {
        name: 'Hot Chocolate',
        description: 'Coklat panas dengan whipped cream',
        price: 28000,
        category: 'non-kopi',
        image: 'hot-chocolate.jpg'
      },
      {
        name: 'Teh Tarik',
        description: 'Teh susu khas Malaysia yang creamy',
        price: 22000,
        category: 'non-kopi',
        image: 'teh-tarik.jpg'
      },
      {
        name: 'Lemon Tea',
        description: 'Teh dengan perasan lemon segar',
        price: 20000,
        category: 'non-kopi',
        image: 'lemon-tea.jpg'
      },
      
      // Makanan
      {
        name: 'Croissant',
        description: 'Pastry renyah berlapis dengan butter',
        price: 25000,
        category: 'makanan',
        image: 'croissant.jpg'
      },
      {
        name: 'Sandwich Tuna',
        description: 'Roti gandum dengan isian tuna mayo, selada, dan tomat',
        price: 35000,
        category: 'makanan',
        image: 'tuna-sandwich.jpg'
      },
      {
        name: 'Avocado Toast',
        description: 'Roti sourdough dengan alpukat, telur rebus, dan microgreens',
        price: 40000,
        category: 'makanan',
        image: 'avocado-toast.jpg'
      },
      {
        name: 'Chicken Wrap',
        description: 'Tortilla dengan isian ayam panggang, sayuran, dan saus',
        price: 38000,
        category: 'makanan',
        image: 'chicken-wrap.jpg'
      },
      
      // Dessert
      {
        name: 'Tiramisu',
        description: 'Dessert Italia dengan lapisan biskuit yang direndam kopi dan krim mascarpone',
        price: 35000,
        category: 'dessert',
        image: 'tiramisu.jpg'
      },
      {
        name: 'Cheesecake',
        description: 'Kue keju creamy dengan lapisan graham cracker',
        price: 38000,
        category: 'dessert',
        image: 'cheesecake.jpg'
      },
      {
        name: 'Chocolate Brownie',
        description: 'Brownies coklat yang lembut dengan vanilla ice cream',
        price: 32000,
        category: 'dessert',
        image: 'brownie.jpg'
      },
      {
        name: 'Pancake',
        description: 'Pancake fluffy dengan maple syrup dan buah-buahan segar',
        price: 30000,
        category: 'dessert',
        image: 'pancake.jpg'
      }
    ]);
    
    console.log('Database seeded successfully!');
    return { menuItems };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

module.exports = seedDatabase;