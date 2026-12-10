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
