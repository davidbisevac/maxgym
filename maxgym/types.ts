
export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  joinDate: string;
  expiryDate: string;
  price: number;
  membershipType: 'Mesečna' | 'Godišnja' | 'Dnevna' | '12 treninga' | '3+1';
  status: 'Aktivan' | 'Neaktivan';
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  category: string;
  price: number;
}

export interface SaleRecord {
  id: string;
  timestamp: string;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
}

export interface GymSettings {
  membershipPrices: {
    monthly: number[];
    training12: number[];
    plus31: number[];
  };
}

export type Tab = 'dashboard' | 'members' | 'inventory' | 'ai-insights';
