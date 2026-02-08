
import React, { useState } from 'react';
import { Member, InventoryItem, GymSettings, SaleRecord } from '../types';

interface DashboardProps {
  members: Member[];
  inventory: InventoryItem[];
  sales: SaleRecord[];
  settings: GymSettings;
  onUpdateInventoryPrices: (updates: { id: string, price: number }[]) => void;
  onUpdateSettings: (settings: GymSettings) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  members, 
  inventory, 
  sales,
  settings, 
  onUpdateInventoryPrices, 
  onUpdateSettings 
}) => {
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [localInventoryPrices, setLocalInventoryPrices] = useState<Record<string, number>>(
    inventory.reduce((acc, item) => ({ ...acc, [item.id]: item.price }), {})
  );
  const [localSettings, setLocalSettings] = useState<GymSettings>(settings);

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM
  
  // Filtering logic
  const filteredSales = sales.filter(sale => {
    if (viewMode === 'daily') return sale.timestamp.startsWith(todayStr);
    return sale.timestamp.startsWith(currentMonthStr);
  });

  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);

  const activeMembers = members.filter(m => {
    const isNotExpired = new Date(m.expiryDate) >= new Date();
    return m.status === 'Aktivan' && isNotExpired;
  });
  
  const currentMembershipRevenue = activeMembers.reduce((sum, m) => sum + (m.price || 0), 0);

  const handleSavePrices = () => {
    const inventoryUpdates = Object.entries(localInventoryPrices).map(([id, price]) => ({ id, price }));
    onUpdateInventoryPrices(inventoryUpdates);
    onUpdateSettings(localSettings);
    setShowPriceModal(false);
  };

  const openModal = () => {
    setLocalInventoryPrices(inventory.reduce((acc, item) => ({ ...acc, [item.id]: item.price }), {}));
    setLocalSettings(settings);
    setShowPriceModal(true);
  };

  const getMonthName = (monthStr: string) => {
    const date = new Date(monthStr + "-01");
    return date.toLocaleString('sr-RS', { month: 'long' }).toUpperCase();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">
            PREGLED <span className="text-yellow-400">POSLOVANJA</span>
          </h2>
          <div className="flex items-center gap-4 mt-4 bg-neutral-900 p-1 rounded-xl border border-neutral-800 w-fit">
            <button 
              onClick={() => setViewMode('daily')}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'daily' ? 'bg-yellow-400 text-black shadow-lg' : 'text-neutral-500 hover:text-white'}`}
            >
              Dnevni
            </button>
            <button 
              onClick={() => setViewMode('monthly')}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'monthly' ? 'bg-yellow-400 text-black shadow-lg' : 'text-neutral-500 hover:text-white'}`}
            >
              Mesečni
            </button>
          </div>
        </div>
        <button 
          onClick={openModal}
          className="bg-neutral-900 border border-neutral-800 text-yellow-400 px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-yellow-400 hover:text-black transition-all shadow-xl flex items-center gap-3 group"
        >
          <span className="text-lg group-hover:scale-110 transition-transform">⚙️</span>
          KORIGUJ CENE
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-neutral-900 p-8 rounded-3xl border border-neutral-800 flex flex-col justify-between hover:border-yellow-400/50 transition-all group shadow-2xl">
          <div>
            <span className="text-yellow-400 bg-yellow-400/10 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">Aktivni Članovi</span>
            <h3 className="text-5xl font-black text-white mt-6 group-hover:text-yellow-400 transition-colors">{activeMembers.length}</h3>
            <p className="text-neutral-400 text-sm mt-2 font-medium">Trenutno važećih ugovora</p>
          </div>
          <div className="mt-8 pt-6 border-t border-neutral-800">
             <span className="text-white text-xl font-black tracking-tighter">{currentMembershipRevenue} <span className="text-xs text-neutral-500 font-bold uppercase">RSD</span></span>
          </div>
        </div>

        <div className="bg-neutral-900 p-8 rounded-3xl border border-neutral-800 flex flex-col justify-between hover:border-yellow-400/50 transition-all group shadow-2xl">
          <div>
            <span className="text-green-400 bg-green-400/10 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
              {viewMode === 'daily' ? 'Dnevne Transakcije' : 'Mesečne Transakcije'}
            </span>
            <h3 className="text-5xl font-black text-white mt-6 group-hover:text-green-400 transition-colors">{filteredSales.length}</h3>
            <p className="text-neutral-400 text-sm mt-2 font-medium">Ukupno prodaja {viewMode === 'daily' ? 'danas' : 'ovaj mesec'}</p>
          </div>
          <div className="mt-8 pt-6 border-t border-neutral-800">
             <span className="text-white text-xl font-black tracking-tighter uppercase italic">{viewMode === 'daily' ? 'Današnji promet' : `Promet: ${getMonthName(currentMonthStr)}`}</span>
          </div>
        </div>

        <div className="bg-neutral-900 p-8 rounded-3xl border border-neutral-800 flex flex-col justify-between hover:border-yellow-400/50 transition-all group shadow-2xl">
          <div>
            <span className="text-white bg-white/10 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">
              {viewMode === 'daily' ? 'UKUPAN PAZAR (DANAS)' : `UKUPAN PROFIT (${getMonthName(currentMonthStr)})`}
            </span>
            <h3 className="text-5xl font-black text-white mt-6 group-hover:text-yellow-400 transition-colors">
              {totalRevenue} <span className="text-lg">RSD</span>
            </h3>
            <p className="text-neutral-400 text-sm mt-2 font-medium">Članarine + Roba</p>
          </div>
          <div className="mt-8 pt-6 border-t border-neutral-800 text-[10px] text-neutral-600 font-black uppercase tracking-widest italic flex items-center gap-2">
            <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span>
            Realno vreme
          </div>
        </div>
      </div>

      {/* Sales List Window */}
      <div className="grid grid-cols-1 gap-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-[40px] overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-neutral-800 flex justify-between items-center bg-black/40">
            <div>
              <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase">
                {viewMode === 'daily' ? 'DANAŠNJI' : 'MESEČNI'} <span className="text-yellow-400">PROMET</span>
              </h3>
              <p className="text-neutral-500 font-bold text-xs uppercase tracking-widest mt-1">
                {viewMode === 'daily' ? 'Hronološka lista za danas' : `Sve transakcije za ${getMonthName(currentMonthStr)}`}
              </p>
            </div>
            <div className="text-right">
                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1">UKUPAN IZNOS</p>
                <p className="text-3xl font-black text-yellow-400 italic tracking-tighter">{totalRevenue} RSD</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-black text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-5">DATUM / VREME</th>
                  <th className="px-8 py-5">STAVKE / ARTIKLI</th>
                  <th className="px-8 py-5 text-right">IZNOS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {filteredSales.length > 0 ? (
                  filteredSales.slice().reverse().map(sale => (
                    <tr key={sale.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-8 py-5 font-mono text-xs text-neutral-400">
                        <div className="flex flex-col">
                          {viewMode === 'monthly' && (
                            <span className="text-[9px] font-black text-neutral-600 mb-1">
                              {new Date(sale.timestamp).toLocaleDateString('sr-RS')}
                            </span>
                          )}
                          <span>{new Date(sale.timestamp).toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-wrap gap-2">
                          {sale.items.map((item, idx) => (
                            <span key={idx} className={`text-[10px] font-black px-2 py-1 rounded border ${item.name.includes('ČLANARINA') ? 'bg-yellow-400 text-black border-yellow-500' : 'bg-neutral-800 text-white border-neutral-700'}`}>
                              {item.name} {item.quantity > 1 ? `x ${item.quantity}` : ''}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right font-black text-white italic tracking-tighter text-lg">
                        {sale.total} RSD
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-8 py-20 text-center text-neutral-600 font-bold uppercase tracking-widest italic">
                      Nema registrovanog prometa za odabrani period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Price Correction Modal */}
      {showPriceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fadeIn">
          <div className="bg-neutral-950 border-2 border-yellow-400/30 p-10 rounded-[40px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl scrollbar-thin">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase">KOREKCIJA <span className="text-yellow-400">CENA</span></h3>
              <button onClick={() => setShowPriceModal(false)} className="text-neutral-500 hover:text-white text-2xl">✕</button>
            </div>

            <div className="mb-12">
              <h4 className="text-yellow-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6 border-b border-neutral-800 pb-2">Cene Članskih Paketa</h4>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-neutral-500 font-bold uppercase">Mesečna / 12 Tr. (Opcija 1)</label>
                    <input 
                      type="number" 
                      className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-xl p-3 text-white font-bold focus:border-yellow-400 focus:outline-none transition-all"
                      value={localSettings.membershipPrices.monthly[0]}
                      onChange={(e) => setLocalSettings({
                        ...localSettings, 
                        membershipPrices: {
                          ...localSettings.membershipPrices,
                          monthly: [Number(e.target.value), localSettings.membershipPrices.monthly[1]],
                          training12: [Number(e.target.value), localSettings.membershipPrices.training12[1]]
                        }
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-neutral-500 font-bold uppercase">Mesečna / 12 Tr. (Opcija 2)</label>
                    <input 
                      type="number" 
                      className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-xl p-3 text-white font-bold focus:border-yellow-400 focus:outline-none transition-all"
                      value={localSettings.membershipPrices.monthly[1]}
                      onChange={(e) => setLocalSettings({
                        ...localSettings, 
                        membershipPrices: {
                          ...localSettings.membershipPrices,
                          monthly: [localSettings.membershipPrices.monthly[0], Number(e.target.value)],
                          training12: [localSettings.membershipPrices.training12[0], Number(e.target.value)]
                        }
                      })}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-yellow-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6 border-b border-neutral-800 pb-2">Cene Artikla (Inventar)</h4>
              <div className="space-y-4">
                {inventory.map(item => (
                  <div key={item.id} className="flex items-center justify-between bg-neutral-900/50 p-4 rounded-2xl border border-neutral-800">
                    <div>
                      <p className="text-white font-bold text-xs uppercase tracking-tight">{item.name}</p>
                      <p className="text-[9px] text-neutral-600 font-black uppercase">{item.category}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number" 
                        className="w-24 bg-black border border-neutral-800 rounded-lg p-2 text-right text-white font-mono font-bold focus:border-yellow-400 transition-all"
                        value={localInventoryPrices[item.id]}
                        onChange={(e) => setLocalInventoryPrices({...localInventoryPrices, [item.id]: Number(e.target.value)})}
                      />
                      <span className="text-[10px] font-black text-neutral-500 uppercase">RSD</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 flex flex-col gap-4">
              <button onClick={handleSavePrices} className="w-full bg-yellow-400 text-black py-5 rounded-2xl font-black uppercase tracking-[0.3em] hover:bg-yellow-300 transition-all shadow-xl">SAČUVAJ SVE IZMENE</button>
              <button onClick={() => setShowPriceModal(false)} className="w-full bg-neutral-900 text-neutral-500 py-4 rounded-2xl font-black uppercase tracking-widest hover:text-white transition-all">ODUSTANI</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
