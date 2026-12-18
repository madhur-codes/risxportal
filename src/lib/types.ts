export type UserRole = "CUSTOMER" | "ADMIN";
export type OrderStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type FormFieldType =
  | "text"
  | "email"
  | "number"
  | "tel"
  | "textarea"
  | "select"
  | "password"
  | "url"
  | "date";

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormField {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  options?: Array<string | FormFieldOption>;
  min?: number;
  max?: number;
  step?: number;
}

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceDTO {
  id: number;
  name: string;
  description: string | null;
  price: number;
  active: boolean;
  formSchema: FormField[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDTO {
  id: number;
  orderId: number;
  amount: number;
  status: PaymentStatus;
  transactionId: string | null;
  provider: string | null;
  createdAt: string;
  updatedAt: string;
  order?: {
    id: number;
    orderNumber: string;
    status: OrderStatus;
    service?: { id: number; name: string };
    user?: { id: number; name: string; email: string };
  };
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  userId: number;
  serviceId: number;
  quantity: number;
  totalAmount: number;
  customerDetails: Record<string, string | number | boolean | null> | null;
  createdAt: string;
  updatedAt: string;
  service?: Pick<ServiceDTO, "id" | "name" | "description" | "price" | "active">;
  user?: Pick<UserDTO, "id" | "name" | "email" | "role">;
  payment?: PaymentDTO | null;
}

export interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalServices: number;
  totalRevenue: number;
}
