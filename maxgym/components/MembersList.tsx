
import React, { useState, useEffect } from 'react';
import { Member, GymSettings } from '../types';

interface MembersListProps {
  members: Member[];
  onAdd: (m: Member) => void;
  onRemove: (id: string) => void;
  cardCount: number;
  onUpdateCards: (val: number) => void;
  settings: GymSettings;
}

const MembersList: React.FC<MembersListProps> = ({ 
  members, 
  onAdd, 
  onRemove, 
  cardCount, 
  onUpdateCards,
  settings
}) => {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [addCardsAmount, setAddCardsAmount] = useState<number>(0);
  
  const today = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    membershipType: 'Mesečna' as Member['membershipType'],
    startDate: today,
    endDate: '', // Will be set by logic
    price: settings.membershipPrices.monthly[1] // Default to highest monthly
  });

  // Logic for price options and dates based on membership type
  useEffect(() => {
    const d = new Date(formData.startDate);
    let newPrice = formData.price;

    const monthlyOpts = settings.membershipPrices.monthly;
    const training12Opts = settings.membershipPrices.training12;
    const plus31Opts = settings.membershipPrices.plus31;

    if (formData.membershipType === 'Mesečna') {
      d.setMonth(d.getMonth() + 1);
      if (!monthlyOpts.includes(newPrice)) newPrice = monthlyOpts[1];
    } else if (formData.membershipType === '12 treninga') {
      d.setMonth(d.getMonth() + 2);
      if (!training12Opts.includes(newPrice)) newPrice = training12Opts[1];
    } else if (formData.membershipType === '3+1') {
      d.setMonth(d.getMonth() + 4);
      if (!plus31Opts.includes(newPrice)) newPrice = plus31Opts[1];
    } else if (formData.membershipType === 'Godišnja') {
      d.setFullYear(d.getFullYear() + 1);
    }

    setFormData(prev => ({ 
      ...prev, 
      endDate: d.toISOString().split('T')[0],
      price: newPrice 
    }));
  }, [formData.membershipType, formData.startDate, settings]);

  const isDaily = formData.membershipType === 'Dnevna';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fName = isDaily ? 'Dnevni' : formData.firstName;
    const lName = isDaily ? 'Gost' : formData.lastName;

    if (!isDaily && (!fName || !lName)) return;

    const newMember: Member = {
      id: Date.now().toString(),
      firstName: fName,
      lastName: lName,
      joinDate: formData.startDate,
      expiryDate: formData.endDate,
      price: isDaily ? 500 : formData.price,
      membershipType: formData.membershipType,
      status: 'Aktivan'
    };

    onAdd(newMember);
    setFormData({ 
      firstName: '', 
      lastName: '', 
      membershipType: 'Mesečna',
      startDate: today,
      endDate: '', 
      price: settings.membershipPrices.monthly[1]
    });
    setShowForm(false);
  };

  const getPriceOptions = () => {
    if (formData.membershipType === 'Mesečna' || formData.membershipType === '12 treninga') {
      return settings.membershipPrices.monthly;
    }
    if (formData.membershipType === '3+1') {
      return settings.membershipPrices.plus31;
    }
    return null;
  };

  const priceOptions = getPriceOptions();

  const filteredMembers = members.filter(member => {
    const searchLower = searchTerm.toLowerCase();
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    return fullName.includes(searchLower) || member.membershipType.toLowerCase().includes(searchLower);
  });

  const isExpired = (expiry: string) => {
    return new Date(expiry) < new Date();
  };

  return (
    <div className="animate-fadeIn">
      {/* Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-neutral-900 p-6 rounded-3xl border border-neutral-800 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-1">Preostale članske karte</p>
            <div className="flex items-baseline gap-2">
              <span className={`text-4xl font-black italic tracking-tighter ${cardCount < 10 ? 'text-red-500' : 'text-yellow-400'}`}>
                {cardCount}
              </span>
              <span className="text-xs text-neutral-500 font-bold uppercase tracking-widest">Komada</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-neutral-800 rounded-2xl flex items-center justify-center text-2xl border border-neutral-700">🪪</div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if(addCardsAmount > 0) { onUpdateCards(addCardsAmount); setAddCardsAmount(0); } }} className="bg-neutral-900 p-6 rounded-3xl border border-neutral-800 flex items-center gap-4 shadow-lg">
          <div className="flex-1">
            <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-2">Dopuni kartice</label>
            <input 
              type="number"
              placeholder="0"
              value={addCardsAmount || ''}
              onChange={(e) => setAddCardsAmount(parseInt(e.target.value))}
              className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 focus:outline-none transition-all"
            />
          </div>
          <button type="submit" className="mt-6 bg-white text-black h-[52px] px-6 rounded-xl font-black uppercase text-xs hover:bg-yellow-400 transition-all">DOPUNI</button>
        </form>
      </div>

      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6 mb-10">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">Članovi <span className="text-yellow-400">Teretane</span></h2>
          <p className="text-neutral-500 font-bold mt-1 uppercase text-xs tracking-[0.2em]">Baza aktivnih korisnika</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">🔍</span>
            <input 
              type="text"
              placeholder="PRETRAGA..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-xl py-3 pl-11 pr-4 text-xs font-black text-white focus:border-yellow-400 focus:outline-none transition-all uppercase tracking-widest placeholder:text-neutral-700"
            />
          </div>
          <button onClick={() => setShowForm(!showForm)} className="w-full sm:w-auto bg-yellow-400 text-black px-6 py-3 rounded-xl hover:bg-yellow-300 transition shadow-xl font-black uppercase tracking-widest text-sm">
            {showForm ? 'Zatvori' : '+ Novi Član'}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-neutral-900 p-8 rounded-3xl border border-neutral-800 mb-10 animate-slideDown space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Paket</label>
              <select 
                className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 appearance-none cursor-pointer"
                value={formData.membershipType}
                onChange={e => setFormData({...formData, membershipType: e.target.value as any})}
              >
                <option value="Mesečna">Mesečna (1m)</option>
                <option value="12 treninga">12 treninga (2m)</option>
                <option value="3+1">3+1 (4m)</option>
                <option value="Godišnja">Godišnja (1god)</option>
                <option value="Dnevna">Dnevna</option>
              </select>
            </div>

            {!isDaily && (
              <>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Ime</label>
                  <input type="text" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 transition-all" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} placeholder="Marko" required />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Prezime</label>
                  <input type="text" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 transition-all" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} placeholder="Petrović" required />
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Važi od</label>
              <input type="date" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 invert-[0.8]" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest">Važi do (Istek)</label>
              <input type="date" className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 invert-[0.8]" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
            </div>
            {!isDaily && (
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-2 text-center">Iznos Članarine</label>
                {priceOptions ? (
                  <div className="flex bg-black p-1 rounded-xl border-2 border-neutral-800">
                    {priceOptions.map(opt => (
                      <button 
                        key={opt}
                        type="button"
                        onClick={() => setFormData({...formData, price: opt})}
                        className={`flex-1 py-2 rounded-lg text-xs font-black transition-all ${formData.price === opt ? 'bg-yellow-400 text-black shadow-lg' : 'text-neutral-500 hover:text-white'}`}
                      >
                        {opt} RSD
                      </button>
                    ))}
                  </div>
                ) : (
                   <input 
                    type="number" 
                    className="w-full bg-black border-neutral-800 border-2 rounded-xl p-3 text-white font-bold focus:border-yellow-400 transition-all" 
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                  />
                )}
              </div>
            )}
          </div>

          <button type="submit" className="w-full bg-white text-black py-4 rounded-2xl hover:bg-yellow-400 transition font-black uppercase tracking-widest text-sm shadow-xl">
            POTVRDI I REGISTRUJ ČLANA
          </button>
        </form>
      )}

      <div className="bg-neutral-900 rounded-3xl border border-neutral-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-black text-neutral-500 uppercase text-[10px] font-black tracking-widest">
              <tr>
                <th className="px-8 py-6">ČLAN</th>
                <th className="px-8 py-6">PERIOD VAŽENJA</th>
                <th className="px-8 py-6">PAKET & CENA</th>
                <th className="px-8 py-6">STATUS</th>
                <th className="px-8 py-6 text-right">AKCIJE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {filteredMembers.map(member => {
                const expired = isExpired(member.expiryDate);
                return (
                  <tr key={member.id} className="hover:bg-black/40 transition-colors group">
                    <td className="px-8 py-6 font-bold text-white group-hover:text-yellow-400 transition-colors uppercase">
                      {member.firstName} {member.lastName}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-neutral-400 text-[10px] font-black uppercase tracking-widest">Od: {member.joinDate}</span>
                        <span className={`text-xs font-mono font-bold ${expired ? 'text-red-500' : 'text-white'}`}>Do: {member.expiryDate}</span>
                        {expired && <span className="text-[9px] text-red-500 font-black uppercase animate-pulse">Istekla članarina</span>}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] bg-neutral-800 text-yellow-400 border border-yellow-400/20 px-3 py-1 rounded-full font-black uppercase tracking-tighter w-fit">
                          {member.membershipType}
                        </span>
                        <span className="text-xs font-black text-neutral-500">{member.price} RSD</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center">
                        <span className={`h-2 w-2 rounded-full mr-2 ${!expired ? 'bg-yellow-400 shadow-[0_0_8px_#eab308]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`}></span>
                        <span className="text-xs font-black uppercase tracking-tighter">{!expired ? 'AKTIVAN' : 'ISTEKAO'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button onClick={() => onRemove(member.id)} className="text-neutral-600 hover:text-red-500 text-[10px] font-black uppercase tracking-widest underline decoration-2 underline-offset-4">Otkaz</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MembersList;
