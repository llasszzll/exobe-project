export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'eXobe';
export const APP_DESCRIPTION = process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'Africa\'s Premier Multi-Vendor Marketplace';

export const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000';

export const LATEST_PRODUCTS_LIMIT = Number(process.env.LATEST_PRODUCTS_LIMIT) || 8;

export const signInDefaultValues = {
  email: '',
  password: '',
};

export const signUpDefaultValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export const shippingAddressDefaultValues = {
  fullName: '',
  streetAddress: '',
  city: '',
  province: '',
  postalCode: '',
  country: 'South Africa',
};

export const PAYMENT_METHODS = process.env.PAYMENT_METHODS
  ? process.env.PAYMENT_METHODS.split(', ')
  : ['Stripe', 'PayPal', 'CashOnDelivery'];
export const DEFAULT_PAYMENT_METHOD = process.env.DEFAULT_PAYMENT_METHOD || 'Stripe';

export const PAGE_SIZE = Number(process.env.PAGE_SIZE) || 12;

export const USER_ROLES = process.env.USER_ROLES
  ? process.env.USER_ROLES.split(', ')
  : ['admin', 'vendor', 'customer'];

export const reviewFormDefaultValues = {
  title: '',
  comment: '',
  rating: 0,
};

export const SENDER_EMAIL = process.env.SENDER_EMAIL || 'noreply@exobe.africa';

export const CATEGORIES = [
  { name: 'Electronics', slug: 'electronics', image: '/images/categories/electronics.jpg' },
  { name: 'Fashion & Apparel', slug: 'fashion-apparel', image: '/images/categories/fashion.jpg' },
  { name: 'Home & Garden', slug: 'home-garden', image: '/images/categories/home-garden.jpg' },
  { name: 'Sports & Recreation', slug: 'sports-recreation', image: '/images/categories/sports.jpg' },
  { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', image: '/images/categories/beauty.jpg' },
  { name: 'Books & Media', slug: 'books-media', image: '/images/categories/books.jpg' },
  { name: 'Health & Wellness', slug: 'health-wellness', image: '/images/categories/health.jpg' },
  { name: 'Automotive', slug: 'automotive', image: '/images/categories/automotive.jpg' },
  { name: 'Food & Beverages', slug: 'food-beverages', image: '/images/categories/food.jpg' },
  { name: 'Baby & Kids', slug: 'baby-kids', image: '/images/categories/baby.jpg' },
  { name: 'Pet Supplies', slug: 'pet-supplies', image: '/images/categories/pets.jpg' },
  { name: 'Services', slug: 'services', image: '/images/categories/services.jpg' },
];

export const ORDER_STATUS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
export const VENDOR_ORDER_STATUS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const productDefaultValues = {
  name: '',
  slug: '',
  category: '',
  images: [],
  brand: '',
  description: '',
  price: '0',
  stock: 0,
  isFeatured: false,
  banner: null,
};
