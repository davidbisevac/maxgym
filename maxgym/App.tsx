
import React, { useState, useEffect } from 'react';
import { Member, InventoryItem, Tab, GymSettings, SaleRecord } from './types';
import Dashboard from './components/Dashboard';
import MembersList from './components/MembersList';
import InventoryList from './components/InventoryList';
import AIInsights from './components/AIInsights';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [members, setMembers] = useState<Member[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [cardCount, setCardCount] = useState<number>(0);
  const [settings, setSettings] = useState<GymSettings>({
    membershipPrices: {
      monthly: [2500, 2800],
      training12: [2500, 2800],
      plus31: [7500, 8400]
    }
  });

  useEffect(() => {
    const savedMembers = localStorage.getItem('gym_members');
    const savedInventory = localStorage.getItem('gym_inventory');
    const savedSales = localStorage.getItem('gym_sales');
    const savedCardCount = localStorage.getItem('gym_card_count');
    const savedSettings = localStorage.getItem('gym_settings');
    
    if (savedMembers) setMembers(JSON.parse(savedMembers));
    if (savedInventory) setInventory(JSON.parse(savedInventory));
    if (savedSales) setSales(JSON.parse(savedSales));
    if (savedCardCount) setCardCount(parseInt(savedCardCount));
    if (savedSettings) setSettings(JSON.parse(savedSettings));

    if (!savedInventory) {
        const dummyInventory: InventoryItem[] = [
            { id: '1', name: 'Scitec Šejk', quantity: 50, category: 'Suplementi', price: 180 },
            { id: '2', name: 'Dorian/Azgard Šejk', quantity: 50, category: 'Suplementi', price: 200 },
            { id: '3', name: 'Lazar Angelov/Tesla Šejk', quantity: 50, category: 'Suplementi', price: 150 },
            { id: '4', name: 'Saguaro 1.5l', quantity: 100, category: 'Piće', price: 50 },
            { id: '5', name: 'Jazak 1.5l', quantity: 100, category: 'Piće', price: 70 },
            { id: '6', name: 'Rosa 1.5l', quantity: 100, category: 'Piće', price: 100 },
            { id: '7', name: 'Jana 1l', quantity: 100, category: 'Piće', price: 80 },
            { id: '8', name: 'Voda Voda 1l', quantity: 100, category: 'Piće', price: 80 },
            { id: '9', name: 'Jazak 0.75l', quantity: 100, category: 'Piće', price: 80 },
            { id: '10', name: 'Rosa 0.75l', quantity: 100, category: 'Piće', price: 80 },
            { id: '11', name: 'Powerrade', quantity: 50, category: 'Piće', price: 140 },
            { id: '12', name: 'Monster', quantity: 50, category: 'Piće', price: 180 },
            { id: '13', name: 'Ultra Energy 0.25l', quantity: 50, category: 'Piće', price: 100 },
            { id: '14', name: 'Aqua Viva Isotonic', quantity: 50, category: 'Piće', price: 120 },
            { id: '15', name: 'Angel Dust', quantity: 30, category: 'Suplementi', price: 250 },
            { id: '16', name: 'Shot', quantity: 50, category: 'Suplementi', price: 200 },
            { id: '17', name: 'C4', quantity: 50, category: 'Suplementi', price: 150 }
        ];
        setInventory(dummyInventory);
    }
  }, []);

  useEffect(() => localStorage.setItem('gym_members', JSON.stringify(members)), [members]);
  useEffect(() => localStorage.setItem('gym_inventory', JSON.stringify(inventory)), [inventory]);
  useEffect(() => localStorage.setItem('gym_sales', JSON.stringify(sales)), [sales]);
  useEffect(() => localStorage.setItem('gym_card_count', cardCount.toString()), [cardCount]);
  useEffect(() => localStorage.setItem('gym_settings', JSON.stringify(settings)), [settings]);

  const addSale = (sale: SaleRecord) => {
    setSales(prev => [...prev, sale]);
  };

  const addMember = (m: Member) => {
    setMembers(prev => [...prev, m]);
    setCardCount(prev => Math.max(0, prev - 1));
    
    const membershipSale: SaleRecord = {
      id: `mem-sale-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      items: [{
        name: `ČLANARINA: ${m.membershipType.toUpperCase()} (${m.firstName} ${m.lastName})`,
        quantity: 1,
        price: m.price
      }],
      total: m.price
    };
    addSale(membershipSale);
  };

  const removeMember = (id: string) => setMembers(prev => prev.filter(m => m.id !== id));
  
  const updateInventoryQty = (id: string, newQty: number) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, quantity: newQty } : item));
  };

  const updateInventoryPrices = (updates: { id: string, price: number }[]) => {
    setInventory(prev => prev.map(item => {
      const update = updates.find(u => u.id === item.id);
      return update ? { ...item, price: update.price } : item;
    }));
  };

  const addItem = (item: InventoryItem) => setInventory(prev => [...prev, item]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-950 text-neutral-100">
      <nav className="w-full md:w-64 bg-black border-r border-neutral-800 flex flex-col shadow-2xl">
        <div className="p-10 text-center border-b border-neutral-800">
          <h1 className="text-4xl font-black italic tracking-tighter text-yellow-400">MAX<span className="text-white">GYM</span></h1>
        </div>
        <div className="flex-1 px-4 py-8 space-y-3">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full text-left px-5 py-3 rounded-xl transition-all flex items-center space-x-4 group ${activeTab === 'dashboard' ? 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'hover:bg-neutral-900 text-neutral-400'}`}
          >
            <span className={`text-xl ${activeTab === 'dashboard' ? 'text-black' : 'group-hover:text-yellow-400'}`}>📊</span>
            <span className="font-bold tracking-tight uppercase">Kontrolna Tabla</span>
          </button>
          <button 
            onClick={() => setActiveTab('members')}
            className={`w-full text-left px-5 py-3 rounded-xl transition-all flex items-center space-x-4 group ${activeTab === 'members' ? 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'hover:bg-neutral-900 text-neutral-400'}`}
          >
            <span className={`text-xl ${activeTab === 'members' ? 'text-black' : 'group-hover:text-yellow-400'}`}>👥</span>
            <span className="font-bold tracking-tight uppercase">Članovi</span>
          </button>
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`w-full text-left px-5 py-3 rounded-xl transition-all flex items-center space-x-4 group ${activeTab === 'inventory' ? 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'hover:bg-neutral-900 text-neutral-400'}`}
          >
            <span className={`text-xl ${activeTab === 'inventory' ? 'text-black' : 'group-hover:text-yellow-400'}`}>📦</span>
            <span className="font-bold tracking-tight uppercase">Inventar</span>
          </button>
          <button 
            onClick={() => setActiveTab('ai-insights')}
            className={`w-full text-left px-5 py-3 rounded-xl transition-all flex items-center space-x-4 group ${activeTab === 'ai-insights' ? 'bg-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'hover:bg-neutral-900 text-neutral-400'}`}
          >
            <span className={`text-xl ${activeTab === 'ai-insights' ? 'text-black' : 'group-hover:text-yellow-400'}`}>✨</span>
            <span className="font-bold tracking-tight uppercase">AI Savetnik</span>
          </button>
        </div>
        <div className="p-6 bg-black border-t border-neutral-800 text-[10px] text-center text-neutral-500 font-mono">
          SYSTEM_STABLE: 1.0.1
        </div>
      </nav>

      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard 
              members={members} 
              inventory={inventory} 
              sales={sales}
              settings={settings}
              onUpdateInventoryPrices={updateInventoryPrices}
              onUpdateSettings={setSettings}
            />
          )}
          {activeTab === 'members' && (
            <MembersList 
              members={members} 
              onAdd={addMember} 
              onRemove={removeMember} 
              cardCount={cardCount} 
              onUpdateCards={(val) => setCardCount(prev => prev + val)}
              settings={settings}
            />
          )}
          {activeTab === 'inventory' && (
            <InventoryList 
              inventory={inventory} 
              onUpdate={updateInventoryQty} 
              onAdd={addItem} 
              onAddSale={addSale} 
            />
          )}
          {activeTab === 'ai-insights' && <AIInsights members={members} inventory={inventory} />}
        </div>
      </main>
    </div>
  );
};

export default App;
