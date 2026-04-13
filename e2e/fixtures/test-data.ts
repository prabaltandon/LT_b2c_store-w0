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
    cartIcon: 'a[href="/cart"]',
    searchBar: '[data-testid="search-bar"]',

    // Auth - Clerk
    signInModal: '[data-clerk-modal]',
    emailInput: 'input[type="email"]',
    passwordInput: 'input[type="password"]',
    signInButton: 'button:has-text("Sign In")',
    signUpButton: 'button:has-text("Sign Up")',

    // Product
    productCard: '[data-testid="product-card"]',
    productTitle: '[data-testid="product-title"]',
    productPrice: '[data-testid="product-price"]',
    quickViewButton: 'button:has-text("Quick View")',
    addToCartButton: 'button:has-text("Add to Cart")',

    // Collections
    collectionCard: '[data-testid="collection-card"]',
    collectionTitle: '[data-testid="collection-title"]',
    collectionImage: '[data-testid="collection-card"] img',
    shopNowButton: 'button:has-text("Shop Now"), a:has-text("Shop Now")',
    collectionLink: 'a[href*="/shop/collection/"]',

    // Philosophy Section
    philosophySection: 'section:has-text("Our Philosophy")',
    philosophyTitle: 'h2:has-text("Our Philosophy")',
    philosophyContent: 'section:has-text("Our Philosophy") p, section:has-text("Our Philosophy") div',
    philosophyImage: 'section:has-text("Our Philosophy") img',

    // Footer
    footer: 'footer',
    footerLink: 'footer a',
    footerBrand: 'footer h3, footer h4',
    footerDescription: 'footer p',
    footerSocial: 'footer a[href*="instagram"], footer a[href*="facebook"], footer a[href*="twitter"]',
    contactButton: 'footer button:has-text("Contact"), footer a:has-text("Contact")',
    policyLink: 'footer a:has-text("Policy"), footer a:has-text("Terms"), footer a:has-text("Privacy")',
    sitemapSection: 'footer text=Sitemap',

    // Cart
    cartBadge: '.absolute.top-1.right-1',
    emptyCartMessage: 'text=Your cart is empty',
    cartItemRow: '[data-testid="cart-item"]',
    removeItemButton: 'button:has-text("Remove")',
    quantityInput: 'input[type="number"]',
    checkoutButton: 'button:has-text("Proceed to Checkout")',

    // Checkout
    phoneInput: 'input[type="tel"], input[placeholder*="Phone"], input[placeholder*="phone"]',
    addressSelector: '[data-testid="address-selector"]',
    addressOption: '[role="radio"]',
    addNewAddressButton: 'button:has-text("Add New Address")',
    orderSummary: '[data-testid="order-summary"]',
    paymentMethod: '[data-testid="payment-method"]',
    placeOrderButton: 'button:has-text("Place Order")',
    errorMessage: '[role="alert"]',

    // Account
    accountPage: 'text=Account Settings',
    settingsLink: 'a:has-text("Settings")',
    ordersLink: 'a:has-text("Orders")',
    profileSection: '[data-testid="profile-card"]',
    mobileNumberDisplay: 'text=Mobile Number',
    editButton: 'button:has-text("Edit")',
    saveButton: 'button:has-text("Save")',
    backButton: 'button:has-text("Back")',

    // Orders
    orderItem: '[data-testid="order-item"]',
    orderStatus: '[data-testid="order-status"]',
    orderTotal: 'text=₹',
    trackingNumber: '[data-testid="tracking-number"]',
    emptyOrdersMessage: 'text=No orders yet',

    // Address Management
    addressForm: 'form',
    fullNameInput: 'input[placeholder*="Full Name"]',
    streetInput: 'input[placeholder*="Street"]',
    cityInput: 'input[placeholder*="City"]',
    stateInput: 'input[placeholder*="State"]',
    zipCodeInput: 'input[placeholder*="Zip"], input[placeholder*="PIN"]',
    countryInput: 'input[placeholder*="Country"]',
    setDefaultCheckbox: 'input[type="checkbox"]',
    deleteAddressButton: 'button:has-text("Delete")',
  },
}
