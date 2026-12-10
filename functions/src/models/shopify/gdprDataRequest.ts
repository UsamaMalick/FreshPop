export default interface GDPRDataRequest {
  shop_id: number;
  shop_domain: string;
  orders_requested: number[];
  customer: {
    id: number;
    email: string;
    phone: string;
  };
  data_request: {
    id: number;
  };
}

/*
Example:

{
    "shop_id": 954889,
    "shop_domain": "snowdevil.myshopify.com",
    "orders_requested": [
        299938,
        280263,
        220458
    ],
    "customer": {
        "id": 191167,
        "email": "john@email.com",
        "phone": "555-625-1199"
    },
    "data_request": {
        "id": 9999
    }
}
*/
