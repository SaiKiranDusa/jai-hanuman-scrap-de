// Only redirect public pages from the old Wix sitemaps. Keep checkout,
// member pages, order confirmations and newly added pages independent.
export const legacyRoutes = {
    "/contact": "request",
    "/about": "request",
    "/book-online": "request",
    "/faq": "faq",
    "/shipping-returns": "faq",
    "/store-policy": "faq",
    "/service-page/scrap-pickup": "request",
    "/service-page/scrap-negotiation": "rates",
    "/service-page/scrap-valuation": "rates",
    "/product-page/scrap-iron-pieces": "gallery",
    "/product-page/old-book-donation": "gallery",
    "/product-page/cardboard-box-collection": "gallery",
    "/product-page/used-newspaper-bundle": "gallery",
    "/product-page/copper-wire-scrap": "gallery",
    "/product-page/recyclable-plastic-bottles": "gallery",
    "/category/all-products": "gallery",
    "/category/metals": "gallery",
    "/category/paper": "gallery",
    "/category/plastic": "gallery",
    "/events-1/sustainable-earth-forum": "home",
    "/events-1/eco-friendly-practices-workshop": "home",
    "/events-1/introducing-the-land-of-ailoo": "home",
    "/events-1/recycled-art-exhibition-sale": "home",
};

export function pageForSection(section) {
    if (section === "gallery") {
        return "what-we-buy.html";
    }
    return Object.values(legacyRoutes).includes(section) ? "#" + section : "";
}
