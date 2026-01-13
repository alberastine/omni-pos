
import React, { useState } from 'react';
import { useStore } from '../store/useStore';

const ShiftManager: React.FC = () => {
  const { currentShift, startShift, endShift, config, currentUser } = useStore();
  const [startingCash, setStartingCash] = useState<string>('0');
  const [endingCash, setEndingCash] = useState<string>('0');

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    startShift(parseFloat(startingCash));
  };

  const handleEnd = (e: React.FormEvent) => {
    e.preventDefault();
    endShift(parseFloat(endingCash));
  };

  return (
    <div className="max-w-md mx-auto py-12">
      {currentShift ? (
        <div className="bg-white rounded-2xl border shadow-sm p-8 space-y-8 animate-in slide-in-from-bottom-4">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
              <i className="fas fa-clock"></i>
            </div>
            <h2 className="text-2xl font-bold">Active Shift</h2>
            <p className="text-slate-500">You are currently clocked in as <span className="font-bold">{currentUser?.name}</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Started At</p>
              <p className="text-sm font-bold">{new Date(currentShift.startTime).toLocaleTimeString()}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Starting Cash</p>
              <p className="text-sm font-bold">{config.currency}{currentShift.startingCash.toFixed(2)}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Orders Today</p>
              <p className="text-sm font-bold">{currentShift.orderCount}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Net Sales</p>
              <p className="text-sm font-bold text-indigo-600">{config.currency}{currentShift.totalSales.toFixed(2)}</p>
            </div>
          </div>

          <form onSubmit={handleEnd} className="space-y-4 pt-4 border-t">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Final Register Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{config.currency}</span>
                <input 
                  type="number" 
                  step="0.01"
                  value={endingCash}
                  onChange={(e) => setEndingCash(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2 italic">Expected Cash: {config.currency}{(currentShift.startingCash + currentShift.totalSales).toFixed(2)} (Assumes all sales were cash)</p>
            </div>
            <button 
              type="submit"
              className="w-full py-4 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition shadow-lg shadow-red-100"
            >
              CLOSE SHIFT & LOGOUT
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border shadow-sm p-8 space-y-8 animate-in zoom-in-95">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
              <i className="fas fa-sign-in-alt"></i>
            </div>
            <h2 className="text-2xl font-bold">Start New Shift</h2>
            <p className="text-slate-500">Welcome, <span className="font-bold">{currentUser?.name}</span>. Ready for today?</p>
          </div>

          <form onSubmit={handleStart} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Starting Register Cash</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{config.currency}</span>
                <input 
                  type="number" 
                  step="0.01"
                  value={startingCash}
                  onChange={(e) => setStartingCash(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  required
                />
              </div>
            </div>
            <button 
              type="submit"
              className="w-full py-4 rounded-xl font-bold text-white transition shadow-lg shadow-indigo-100"
              style={{ backgroundColor: config.themeColor }}
            >
              BEGIN SHIFT
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ShiftManager;
