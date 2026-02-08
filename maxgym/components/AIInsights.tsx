
import React, { useState } from 'react';
import { Member, InventoryItem } from '../types';
import { getGymInsights } from '../services/geminiService';

interface AIInsightsProps {
  members: Member[];
  inventory: InventoryItem[];
}

const AIInsights: React.FC<AIInsightsProps> = ({ members, inventory }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const generateReport = async () => {
    setLoading(true);
    const result = await getGymInsights(members, inventory);
    setReport(result || "Greška pri generisanju.");
    setLoading(false);
  };

  return (
    <div className="animate-fadeIn">
      <header className="mb-10">
        <h2 className="text-4xl font-black text-white flex items-center italic uppercase tracking-tighter">
          <span className="mr-4 text-yellow-400">⚡</span> AI Savetnik
        </h2>
        <p className="text-neutral-500 font-bold uppercase text-xs tracking-widest mt-1">Strateška inteligencija za tvoj biznis</p>
      </header>

      <div className="bg-neutral-900 p-10 rounded-[40px] border border-neutral-800 min-h-[500px] flex flex-col shadow-2xl relative overflow-hidden">
        {/* Abstract background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-400/5 blur-[100px] rounded-full -mr-20 -mt-20"></div>

        {!report && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center relative z-10">
            <div className="w-24 h-24 bg-yellow-400/10 rounded-[2rem] flex items-center justify-center mb-8 border border-yellow-400/20 rotate-12 group hover:rotate-0 transition-transform duration-500">
              <span className="text-5xl">🧠</span>
            </div>
            <h3 className="text-3xl font-black text-white mb-4 uppercase italic tracking-tighter">POVEĆAJ SVOJE PERFORMANSE</h3>
            <p className="text-neutral-400 max-w-sm mb-10 font-medium leading-relaxed">Naš AI će analizirati tvoju bazu od <span className="text-yellow-400 font-black">{members.length} članova</span> i tvoje zalihe kako bi ti pružio plan akcije.</p>
            <button 
              onClick={generateReport}
              className="bg-yellow-400 text-black px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-lg hover:scale-105 transition-all shadow-[0_20px_40px_rgba(234,179,8,0.2)]"
            >
              GENERISANJE IZVEŠTAJA
            </button>
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center relative z-10">
            <div className="relative mb-8">
              <div className="animate-ping absolute inset-0 rounded-full bg-yellow-400/20"></div>
              <div className="relative animate-spin rounded-full h-16 w-16 border-[6px] border-yellow-400 border-t-transparent"></div>
            </div>
            <p className="text-white font-black uppercase tracking-widest text-lg italic">Procesiranje podataka...</p>
            <p className="text-neutral-500 text-sm mt-3 font-bold">OPTIMIZACIJA STRATEGIJE U TOKU</p>
          </div>
        )}

        {report && !loading && (
          <div className="flex-1 animate-fadeIn relative z-10">
            <div className="bg-black/60 p-8 rounded-3xl border border-neutral-800 backdrop-blur-sm">
                <h4 className="text-yellow-400 font-black mb-8 flex items-center uppercase italic tracking-tighter text-xl">
                    <span className="bg-yellow-400 text-black px-3 py-1 rounded-lg mr-4 shadow-lg not-italic">REPORT</span> 
                    STRATEŠKA ANALIZA
                </h4>
                <div className="text-neutral-300 leading-loose whitespace-pre-wrap font-medium text-lg">
                    {report}
                </div>
            </div>
            <div className="mt-10 flex justify-center">
                <button 
                    onClick={() => setReport(null)}
                    className="text-neutral-600 hover:text-yellow-400 font-black uppercase tracking-widest text-xs transition-all underline decoration-2 underline-offset-8"
                >
                    OSVEŽI PARAMETRE I PONOVI ANALIZU
                </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-neutral-900 p-6 rounded-2xl text-yellow-400/80 text-xs border border-neutral-800 font-black uppercase tracking-widest leading-relaxed">
          <strong>PROTOKOL:</strong> AI SAVETI SU GENERISANI NA OSNOVU TRENUTNOG STANJA BAZE PODATAKA.
        </div>
        <div className="bg-neutral-900 p-6 rounded-2xl text-neutral-500 text-xs border border-neutral-800 font-black uppercase tracking-widest leading-relaxed">
          <strong>SAVET:</strong> ZA MAKSIMALNU PRECIZNOST, REDOVNO AŽURIRAJTE STANJE INVENTARA.
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
