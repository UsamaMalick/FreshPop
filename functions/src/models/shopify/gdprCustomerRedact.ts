export default interface GDPRCustomerRedact {
  shop_id: number;
  shop_domain: string;
  customer: {
    id: number;
    email: string;
    phone: string;
  };
  orders_to_redact: number[];
}

/*
Example:

{
    "shop_id": 954889,
    "shop_domain": "snowdevil.myshopify.com",
    "customer": {
        "id": 191167,
        "email": "john@email.com",
        "phone": "555-625-1199"
    },
    "orders_to_redact": [
        299938,
        280263,
        220458
    ]
}

*/
