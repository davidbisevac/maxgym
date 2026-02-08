
import React, { useState } from 'react';
import { InventoryItem, SaleRecord } from '../types';

interface InventoryListProps {
  inventory: InventoryItem[];
  onUpdate: (id: string, qty: number) => void;
  onAdd: (item: InventoryItem) => void;
  onAddSale: (sale: SaleRecord) => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ inventory, onUpdate, onAdd, onAddSale }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [subTab, setSubTab] = useState<'stock' | 'sales'>('stock');
  const [searchTerm, setSearchTerm] = useState('');
  const [newItem, setNewItem] = useState({ name: '', category: '', price: 0, quantity: 0 });
  const [cart, setCart] = useState<Record<string, number>>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || newItem.quantity < 0) return;
    onAdd({
      id: Date.now().toString(),
      ...newItem
    });
    setNewItem({ name: '', category: '', price: 0, quantity: 0 });
    setShowAdd(false);
  };

  const updateCartQty = (id: string, delta: number) => {
    const item = inventory.find(i => i.id === id);
    if (!item) return;

    const currentCartQty = cart[id] || 0;
    const newQty = currentCartQty + delta;

    if (newQty <= 0) {
      const newCart = { ...cart };
      delete newCart[id];
      setCart(newCart);
    } else if (newQty <= item.quantity) {
      setCart({ ...cart, [id]: newQty });
    }
  };

  const filteredInventory = inventory.filter(item => {
    const searchLower = searchTerm.toLowerCase();
    return item.name.toLowerCase().includes(searchLower) || 
           item.category.toLowerCase().includes(searchLower);
  });

  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const item = inventory.find(i => i.id === id);
    return { ...item, cartQty: qty } as InventoryItem & { cartQty: number };
  });

  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.cartQty), 0);
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.cartQty, 0);

  const executeSale = () => {
    const saleRecord: SaleRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      items: cartItems.map(item => ({
        name: item.name,
        quantity: item.cartQty,
        price: item.price
      })),
      total: totalPrice
    };

    onAddSale(saleRecord);

    cartItems.forEach(cartItem => {
      onUpdate(cartItem.id, cartItem.quantity - cartItem.cartQty);
    });

    setCart({});
    setShowConfirmModal(false);
  };

  return (
    <div className="animate-fadeIn relative pb-32">
      <div className="flex flex-col xl:flex-row xl:justify-between xl:items-end gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">Upravljanje <span className="text-yellow-400">Robom</span></h2>
          <p className="text-neutral-500 font-bold mt-1 uppercase text-xs tracking-[0.2em]">Magacin i terminal za prodaju</p>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="relative w-full md:w-64">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">🔍</span>
            <input 
              type="text"
              placeholder="PRETRAŽI ARTIKLE..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-xl py-3 pl-11 pr-4 text-[10px] font-black text-white focus:border-yellow-400 focus:outline-none transition-all uppercase tracking-widest"
            />
          </div>

          <div className="flex bg-neutral-900 p-1 rounded-2xl border border-neutral-800 w-full md:w-auto">
            <button onClick={() => setSubTab('stock')} className={`flex-1 md:flex-none px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${subTab === 'stock' ? 'bg-yellow-400 text-black shadow-lg' : 'text-neutral-500 hover:text-white'}`}>Stanje</button>
            <button onClick={() => setSubTab('sales')} className={`flex-1 md:flex-none px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${subTab === 'sales' ? 'bg-yellow-400 text-black shadow-lg' : 'text-neutral-500 hover:text-white'}`}>Prodaja</button>
          </div>

          {subTab === 'stock' && (
            <button onClick={() => setShowAdd(!showAdd)} className="w-full md:w-auto bg-white text-black px-6 py-3 rounded-xl hover:bg-yellow-400 transition shadow-xl font-black uppercase tracking-widest text-sm">
              {showAdd ? 'Zatvori' : '+ Novi Artikal'}
            </button>
          )}
        </div>
      </div>

      {subTab === 'stock' && showAdd && (
        <form onSubmit={handleAdd} className="bg-neutral-900 p-8 rounded-3xl border border-neutral-800 mb-10 grid grid-cols-1 md:grid-cols-4 gap-6 items-end animate-slideDown">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Naziv</label>
            <input type="text" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 focus:border-yellow-400 text-white font-bold" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} placeholder="npr. Voda 0.5l" />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Kategorija</label>
            <input type="text" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 focus:border-yellow-400 text-white font-bold" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} placeholder="npr. Piće" />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Cena</label>
            <input type="number" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 focus:border-yellow-400 text-white font-bold" value={newItem.price} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})} />
          </div>
          <button type="submit" className="bg-yellow-400 text-black py-3.5 rounded-xl hover:bg-yellow-300 transition font-black uppercase tracking-widest text-sm shadow-lg">DODAJ U STOK</button>
        </form>
      )}

      {subTab === 'stock' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredInventory.map(item => (
            <div key={item.id} className="bg-neutral-900 p-8 rounded-3xl border border-neutral-800 hover:border-yellow-400 transition-all group shadow-xl">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-black text-white text-xl uppercase italic group-hover:text-yellow-400 transition-colors tracking-tighter">{item.name}</h3>
                  <span className="text-[10px] text-neutral-500 font-black uppercase tracking-widest mt-1 block">{item.category}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${item.quantity < 10 ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20'}`}>
                  {item.quantity} KOM
                </span>
              </div>
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-neutral-800 font-black text-white text-2xl italic tracking-tighter">
                <span>{item.price} RSD</span>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => onUpdate(item.id, Math.max(0, item.quantity - 1))} 
                    className="bg-neutral-800 hover:bg-yellow-400 hover:text-black w-8 h-8 rounded-lg flex items-center justify-center text-white transition-all text-sm shadow-md"
                  >
                    -
                  </button>
                  <input 
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={(e) => onUpdate(item.id, parseInt(e.target.value) || 0)}
                    className="w-16 bg-black border border-neutral-800 rounded-lg py-1 px-2 text-center text-yellow-400 font-mono text-base focus:border-yellow-400 focus:outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button 
                    onClick={() => onUpdate(item.id, item.quantity + 1)} 
                    className="bg-neutral-800 hover:bg-yellow-400 hover:text-black w-8 h-8 rounded-lg flex items-center justify-center text-white transition-all text-sm shadow-md"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fadeIn">
          {filteredInventory.map(item => {
            const inCart = cart[item.id] || 0;
            return (
              <div key={item.id} className={`bg-black p-8 rounded-3xl border-2 transition-all ${item.quantity > 0 ? 'border-neutral-900 hover:border-yellow-400' : 'border-red-900/30 opacity-60'}`}>
                <div className="mb-6">
                  <span className="text-[10px] text-neutral-500 font-black uppercase tracking-widest block mb-1">{item.category}</span>
                  <h3 className="font-black text-white text-2xl uppercase italic tracking-tighter">{item.name}</h3>
                </div>
                <div className="bg-neutral-900/50 p-4 rounded-2xl mb-6 flex justify-between items-center text-xs font-black uppercase">
                  <span className="text-neutral-500 tracking-tighter">Cena:</span>
                  <span className="text-yellow-400">{item.price} RSD</span>
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-xs font-bold text-neutral-400">Na stanju: <span className="text-white">{item.quantity}</span></span>
                    {inCart > 0 && <span className="text-xs font-black text-yellow-400 uppercase tracking-tighter animate-pulse">U KORPI: {inCart}</span>}
                  </div>
                  <div className="flex gap-2">
                    <button disabled={item.quantity <= 0} onClick={() => updateCartQty(item.id, 1)} className={`flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all ${item.quantity > inCart ? 'bg-yellow-400 text-black hover:scale-[1.02]' : 'bg-neutral-800 text-neutral-600 cursor-not-allowed'}`}>
                      {item.quantity > inCart ? '+ DODAJ' : 'NEMA VIŠE'}
                    </button>
                    {inCart > 0 && (
                      <button onClick={() => updateCartQty(item.id, -1)} className="w-14 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl flex items-center justify-center font-black text-lg">-</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'sales' && totalItemsCount > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl z-40 animate-slideUp">
          <div className="bg-black/90 backdrop-blur-xl border-2 border-yellow-400 rounded-[30px] p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="bg-yellow-400 text-black px-4 py-2 rounded-xl font-black text-sm uppercase tracking-tighter">{totalItemsCount} ARTIKALA</div>
              <div className="text-white">
                <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-1">UKUPNO</p>
                <p className="text-2xl font-black italic tracking-tighter">{totalPrice} RSD</p>
              </div>
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <button onClick={() => setCart({})} className="px-6 py-4 rounded-2xl text-neutral-500 hover:text-white font-black text-xs uppercase tracking-widest">ISPRAZNI</button>
              <button onClick={() => setShowConfirmModal(true)} className="flex-1 md:flex-none bg-yellow-400 text-black px-10 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-sm hover:bg-yellow-300 transition-all shadow-xl">PRODAJ SVE</button>
            </div>
          </div>
        </div>
      )}

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fadeIn">
          <div className="bg-neutral-950 border-2 border-yellow-400/50 p-10 rounded-[40px] max-w-lg w-full shadow-2xl">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-yellow-400/10 rounded-full flex items-center justify-center mx-auto mb-6">🧾</div>
              <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">POTVRDA RAČUNA</h3>
            </div>
            <div className="max-h-60 overflow-y-auto mb-8 space-y-3 pr-2 scrollbar-thin">
              {cartItems.map(item => (
                <div key={item.id} className="flex justify-between items-center bg-neutral-900/50 p-4 rounded-2xl border border-neutral-800">
                  <div className="text-sm font-bold uppercase text-white">{item.name} x {item.cartQty}</div>
                  <div className="text-yellow-400 font-black">{item.cartQty * item.price} RSD</div>
                </div>
              ))}
            </div>
            <div className="border-t border-neutral-800 pt-6 mb-10 flex justify-between items-end">
                <span className="text-neutral-500 font-black uppercase tracking-widest text-xs">UKUPNO:</span>
                <span className="text-4xl font-black text-white italic tracking-tighter">{totalPrice} RSD</span>
            </div>
            <div className="flex flex-col gap-4">
              <button onClick={executeSale} className="w-full bg-yellow-400 text-black py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-yellow-300 text-lg shadow-lg">FINALIZUJ PRODAJU</button>
              <button onClick={() => setShowConfirmModal(false)} className="w-full bg-neutral-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest">NAZAD</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryList;
