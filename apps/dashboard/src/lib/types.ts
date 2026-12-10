export type Product = {
  id: number;
  title: string;
  price: number;
  inStock: boolean;
};

export type WholesaleProduct = {
  id: number;
  title: string;
  description: string;
  price: number;
  amount: number;
  image: string | null;
  createdAt: string;
};

export type CustomerOrder = {
  id: number;
  customerId: number;
  note: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
  items: {
    id: number;
    orderId: number;
    title: string;
    unitPrice: number;
    quantity: number;
  }[];
};

export type Order = CustomerOrder & {
  customer: {
    id: number;
    phoneNumber: string;
  };
};
