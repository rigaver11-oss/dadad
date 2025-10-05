import { createContext, useContext, useState, ReactNode, useEffect } from "react";

// Types
export interface Client {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  city: string;
  orders: number;
  status: string;
}

export interface Order {
  id: string;
  date: string;
  client: string;
  description: string;
  status: string;
  weight: number;
  volume: number;
  value: number; // Итоговая стоимость для клиента в RUB
  items: number;
  supplier: string;
  tracking: string;
  // Financial fields
  paymentStatus: "Не оплачен" | "Предоплата 50%" | "Оплачен полностью";
  supplierCost: number; // Стоимость у поставщика в CNY
  deliveryCost: number; // Стоимость доставки в RUB
  customsCost: number; // Таможенные платежи в RUB
  managerFee: number; // Комиссия менеджера в RUB
  exchangeRate: number; // Курс ¥ к ₽ на момент заказа
  profit?: number; // Прибыль (вычисляется)
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  wechat: string;
  category: string; // Категория товаров
  rating: number; // 1-5
  ordersCount: number;
  averagePrice: number; // Средняя стоимость заказа
  deliveryTime: number; // Средний срок в днях
  notes: string;
}

export interface Settings {
  exchangeRate: number; // Текущий курс ¥ к ₽
  managerMarkup: number; // Наценка менеджера в %
}

export interface Document {
  id: string;
  name: string;
  type: string;
  orderId: string;
  client: string;
  uploadDate: string;
  status: string;
  size: string;
}

interface AppContextType {
  clients: Client[];
  orders: Order[];
  documents: Document[];
  suppliers: Supplier[];
  settings: Settings;
  addClient: (client: Omit<Client, "id" | "orders">) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  addOrder: (order: Omit<Order, "id" | "date">) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  addDocument: (doc: Omit<Document, "id" | "uploadDate">) => void;
  updateDocument: (id: string, doc: Partial<Document>) => void;
  deleteDocument: (id: string) => void;
  addSupplier: (supplier: Omit<Supplier, "id" | "ordersCount">) => void;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  updateSettings: (settings: Partial<Settings>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// LocalStorage keys
const STORAGE_KEYS = {
  CLIENTS: "cargo-app-clients",
  ORDERS: "cargo-app-orders",
  DOCUMENTS: "cargo-app-documents",
  SUPPLIERS: "cargo-app-suppliers",
  SETTINGS: "cargo-app-settings",
};

// Initial data
const initialClients: Client[] = [
  {
    id: "1",
    name: "ООО Стройтех",
    contact: "Иванов Иван",
    phone: "+7 (495) 123-45-67",
    email: "ivanov@stroyteh.ru",
    city: "Москва",
    orders: 24,
    status: "Активный",
  },
  {
    id: "2",
    name: "ИП Волков",
    contact: "Волков Петр",
    phone: "+7 (812) 234-56-78",
    email: "volkov@mail.ru",
    city: "Санкт-Петербург",
    orders: 15,
    status: "Активный",
  },
  {
    id: "3",
    name: "ООО МегаТорг",
    contact: "Сидорова Анна",
    phone: "+7 (495) 345-67-89",
    email: "info@megatorg.ru",
    city: "Москва",
    orders: 42,
    status: "VIP",
  },
];

const initialOrders: Order[] = [
  {
    id: "ORD-001",
    date: "2024-03-15",
    client: "ООО Стройтех",
    description: "Строительный инструмент",
    status: "В пути",
    weight: 450,
    volume: 2.5,
    value: 156000,
    items: 15,
    supplier: "Guangzhou Tools Ltd",
    tracking: "CN123456789",
    paymentStatus: "Предоплата 50%",
    supplierCost: 65000, // ¥
    deliveryCost: 38000, // ₽
    customsCost: 23000, // ₽
    managerFee: 15000, // ₽
    exchangeRate: 12.5, // 1¥ = 12.5₽
    profit: 15000,
  },
  {
    id: "ORD-002",
    date: "2024-03-14",
    client: "ИП Волков",
    description: "Электроника",
    status: "На складе",
    weight: 120,
    volume: 0.8,
    value: 89000,
    items: 45,
    supplier: "Shenzhen Electronics Co",
    tracking: "CN987654321",
    paymentStatus: "Оплачен полностью",
    supplierCost: 28000, // ¥
    deliveryCost: 17000, // ₽
    customsCost: 13000, // ₽
    managerFee: 11000, // ₽
    exchangeRate: 12.5,
    profit: 11000,
  },
];

const initialSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    name: "Guangzhou Tools Ltd",
    contact: "Li Wei",
    phone: "+86 20 8888 9999",
    wechat: "liwei_tools",
    category: "Строительные инструменты",
    rating: 4.5,
    ordersCount: 15,
    averagePrice: 50000,
    deliveryTime: 7,
    notes: "Надежный поставщик инструментов",
  },
  {
    id: "SUP-002",
    name: "Shenzhen Electronics Co",
    contact: "Wang Ming",
    phone: "+86 755 1234 5678",
    wechat: "wangming_electronics",
    category: "Электроника",
    rating: 4.8,
    ordersCount: 23,
    averagePrice: 35000,
    deliveryTime: 5,
    notes: "Быстрая отправка, качественная электроника",
  },
  {
    id: "SUP-003",
    name: "Yiwu Trade Market",
    contact: "Zhang Hua",
    phone: "+86 579 8765 4321",
    wechat: "zhanghua_trade",
    category: "Товары для дома",
    rating: 4.2,
    ordersCount: 31,
    averagePrice: 25000,
    deliveryTime: 10,
    notes: "Широкий ассортимент товаров для дома",
  },
];

const initialSettings: Settings = {
  exchangeRate: 12.5, // 1¥ = 12.5₽ (актуальный курс)
  managerMarkup: 15, // 15% наценка
};

const initialDocuments: Document[] = [
  {
    id: "DOC-001",
    name: "Инвойс ORD-001",
    type: "Инвойс",
    orderId: "ORD-001",
    client: "ООО Стройтех",
    uploadDate: "2024-03-10",
    status: "Готов",
    size: "245 KB",
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  // Load from localStorage or use initial data
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    return saved ? JSON.parse(saved) : initialClients;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [documents, setDocuments] = useState<Document[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    return saved ? JSON.parse(saved) : initialDocuments;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    return saved ? JSON.parse(saved) : initialSuppliers;
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : initialSettings;
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  const addClient = (clientData: Omit<Client, "id" | "orders">) => {
    const newClient: Client = {
      ...clientData,
      id: Date.now().toString(),
      orders: 0,
    };
    setClients([...clients, newClient]);
  };

  const updateClient = (id: string, clientData: Partial<Client>) => {
    setClients(clients.map(c => c.id === id ? { ...c, ...clientData } : c));
  };

  const deleteClient = (id: string) => {
    setClients(clients.filter(c => c.id !== id));
  };

  const addOrder = (orderData: Omit<Order, "id" | "date">) => {
    const orderCount = orders.length + 1;
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${String(orderCount).padStart(3, "0")}`,
      date: new Date().toISOString().split("T")[0],
    };
    setOrders([...orders, newOrder]);

    // Update client order count
    const client = clients.find(c => c.name === orderData.client);
    if (client) {
      updateClient(client.id, { orders: client.orders + 1 });
    }
  };

  const updateOrder = (id: string, orderData: Partial<Order>) => {
    setOrders(orders.map(o => o.id === id ? { ...o, ...orderData } : o));
  };

  const deleteOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
  };

  const addDocument = (docData: Omit<Document, "id" | "uploadDate">) => {
    const docCount = documents.length + 1;
    const newDoc: Document = {
      ...docData,
      id: `DOC-${String(docCount).padStart(3, "0")}`,
      uploadDate: new Date().toISOString().split("T")[0],
    };
    setDocuments([...documents, newDoc]);
  };

  const updateDocument = (id: string, docData: Partial<Document>) => {
    setDocuments(documents.map(d => d.id === id ? { ...d, ...docData } : d));
  };

  const deleteDocument = (id: string) => {
    setDocuments(documents.filter(d => d.id !== id));
  };

  const addSupplier = (supplierData: Omit<Supplier, "id" | "ordersCount">) => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `SUP-${String(suppliers.length + 1).padStart(3, "0")}`,
      ordersCount: 0,
    };
    setSuppliers([...suppliers, newSupplier]);
  };

  const updateSupplier = (id: string, supplierData: Partial<Supplier>) => {
    setSuppliers(suppliers.map(s => s.id === id ? { ...s, ...supplierData } : s));
  };

  const deleteSupplier = (id: string) => {
    setSuppliers(suppliers.filter(s => s.id !== id));
  };

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings({ ...settings, ...newSettings });
  };

  return (
    <AppContext.Provider
      value={{
        clients,
        orders,
        documents,
        suppliers,
        settings,
        addClient,
        updateClient,
        deleteClient,
        addOrder,
        updateOrder,
        deleteOrder,
        addDocument,
        updateDocument,
        deleteDocument,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
