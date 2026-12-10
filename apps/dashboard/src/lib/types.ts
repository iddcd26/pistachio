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

export type Order = {
  id: number;
  customerId: number;
  note: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
  customer: {
    id: number;
    phoneNumber: string;
  };
  items: {
    id: number;
    orderId: number;
    title: string;
    unitPrice: number;
    quantity: number;
  }[];
};
