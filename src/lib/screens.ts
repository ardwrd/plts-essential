export const screens = [
  {
    "key": "home",
    "file": "01_home",
    "label": "Homepage",
    "desktopHeight": 5115,
    "mobileHeight": 6141
  },
  {
    "key": "shop",
    "file": "02_shop_all",
    "label": "Shop All",
    "desktopHeight": 1812,
    "mobileHeight": 1708
  },
  {
    "key": "category",
    "file": "03_category",
    "label": "Collection",
    "desktopHeight": 1812,
    "mobileHeight": 1708
  },
  {
    "key": "product",
    "file": "06_product_detail",
    "label": "Product Detail",
    "desktopHeight": 1747,
    "mobileHeight": 2063
  },
  {
    "key": "wishlist",
    "file": "09_wishlist",
    "label": "Wishlist",
    "desktopHeight": 1172,
    "mobileHeight": 1708
  },
  {
    "key": "cart",
    "file": "10_cart",
    "label": "Shopping Cart",
    "desktopHeight": 1592,
    "mobileHeight": 1593
  },
  {
    "key": "checkout",
    "file": "11_checkout",
    "label": "Checkout",
    "desktopHeight": 1872,
    "mobileHeight": 2226
  },
  {
    "key": "confirmation",
    "file": "12_payment_status",
    "label": "Payment Status",
    "desktopHeight": 1312,
    "mobileHeight": 1393
  }
] as const;
export type Screen = typeof screens[number]["key"];
