export const testData = {
  users: {
    validUser: {
      email: 'test@example.com',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User',
      phone: '+919876543210',
    },
    anotherUser: {
      email: 'another@example.com',
      password: 'AnotherPass123!',
      firstName: 'Another',
      lastName: 'User',
      phone: '+919988776655',
    },
  },

  addresses: {
    homeAddress: {
      fullName: 'Test User',
      street: '123 Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      country: 'India',
      phone: '+919876543210',
    },
    officeAddress: {
      fullName: 'Test User',
      street: '456 Business Ave',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      country: 'India',
      phone: '+919876543210',
    },
  },

  products: {
    tshirt: {
      name: 'Classic T-Shirt',
      sku: 'TS-001',
      price: 499,
    },
    jeans: {
      name: 'Blue Jeans',
      sku: 'JN-001',
      price: 1499,
    },
    shirt: {
      name: 'Formal Shirt',
      sku: 'FS-001',
      price: 999,
    },
  },

  orders: {
    sampleOrder: {
      orderNumber: 'ORD-001',
      status: 'processing',
      totalAmount: 1998,
      items: [
        {
          productName: 'Classic T-Shirt',
          quantity: 2,
        },
      ],
    },
  },

  paymentData: {
    validCard: {
      cardNumber: '4111111111111111',
      expiryMonth: '12',
      expiryYear: '25',
      cvv: '123',
    },
    invalidCard: {
      cardNumber: '4000000000000002',
      expiryMonth: '12',
      expiryYear: '25',
      cvv: '123',
    },
  },

  selectors: {
    // Navigation
    navbar: '[data-testid="navbar"]',
    userButton: '[data-testid="user-button"]',
    accountLink: 'text=Account',
    settingsLink: 'text=Settings',
    ordersLink: 'text=Orders',

    // Auth
    emailInput: 'input[type="email"]',
    passwordInput: 'input[type="password"]',
    signInButton: 'button:has-text("Sign In")',
    signUpButton: 'button:has-text("Sign Up")',

    // Product
    productCard: '[data-testid="product-card"]',
    productTitle: '[data-testid="product-title"]',
    addToCartButton: 'button:has-text("Add to Cart")',
    priceTag: '[data-testid="product-price"]',

    // Checkout
    checkoutButton: 'button:has-text("Checkout")',
    phoneInput: 'input[placeholder*="Phone"]',
    addressSelect: '[data-testid="address-selector"]',
    paymentMethod: '[data-testid="payment-method"]',
    placeOrderButton: 'button:has-text("Place Order")',

    // Orders
    orderItem: '[data-testid="order-item"]',
    orderStatus: '[data-testid="order-status"]',
    trackingNumber: '[data-testid="tracking-number"]',

    // Account
    profileCard: '[data-testid="profile-card"]',
    editButton: 'button:has-text("Edit")',
    saveButton: 'button:has-text("Save")',
  },
}
