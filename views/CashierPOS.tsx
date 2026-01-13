
import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Product, OrderItem, Category, Discount } from '../types';

const CashierPOS: React.FC = () => {
  const { products, categories, config, currentShift, addOrder, discounts, supplies } = useStore();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedDiscountId, setSelectedDiscountId] = useState<string>(discounts[0]?.id || '');
  const [paymentType, setPaymentType] = useState<'CASH' | 'DIGITAL'>('CASH');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState<any>(null);

  const filteredProducts = useMemo(() => {
    return activeCategory ? products.filter(p => p.categoryId === activeCategory) : products;
  }, [activeCategory, products]);

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      setCart(cart.map(item => 
        item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { productId: product.id, quantity: 1, priceAtSale: product.price }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const selectedDiscount = discounts.find(d => d.id === selectedDiscountId);
  const subtotal = cart.reduce((acc, item) => acc + (item.priceAtSale * item.quantity), 0);
  const discountAmount = selectedDiscount 
    ? (selectedDiscount.type === 'PERCENTAGE' ? (subtotal * selectedDiscount.value / 100) : selectedDiscount.value)
    : 0;
  const taxAmount = subtotal * config.taxRate;
  const total = Math.max(0, subtotal - discountAmount + taxAmount);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // Check stock before checkout
    for (const item of cart) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        for (const ri of prod.recipe) {
          const supply = supplies.find(s => s.id === ri.supplyId);
          if (supply && supply.stock < (ri.amount * item.quantity)) {
            alert(`Insufficient stock for ${supply.name}. Required: ${ri.amount * item.quantity}, Available: ${supply.stock}`);
            return;
          }
        }
      }
    }

    const orderData = {
      cashierId: currentShift?.cashierId || 'anonymous',
      items: cart,
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      total,
      paymentType
    };

    addOrder(orderData);
    setLastOrder(orderData);
    setCart([]);
    setShowReceipt(true);
  };

  if (!currentShift) {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4">
        <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-3xl">
          <i className="fas fa-clock"></i>
        </div>
        <h2 className="text-2xl font-bold">No Active Shift</h2>
        <p className="text-slate-500">Please start a shift to begin selling.</p>
        <a href="#/cashier/shift" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:scale-105 transition">
          Go to Shift Management
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-full gap-6">
      {/* Product Selection */}
      <div className="flex-1 space-y-6">
        {/* Categories */}
        <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
          <button 
            onClick={() => setActiveCategory(null)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition ${!activeCategory ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50'}`}
          >
            All Items
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition flex items-center space-x-2 ${activeCategory === cat.id ? 'bg-indigo-600 text-white' : 'bg-white border text-slate-600 hover:bg-slate-50'}`}
            >
              <i className={`fas fa-${cat.icon}`}></i>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map(product => (
            <div 
              key={product.id}
              onClick={() => addToCart(product)}
              className="group bg-white rounded-xl border p-2 cursor-pointer hover:shadow-lg transition flex flex-col h-48"
            >
              <div className="relative h-24 rounded-lg overflow-hidden mb-2">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                <div className="absolute top-1 right-1 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-xs font-bold text-indigo-600">
                  {config.currency}{product.price.toFixed(2)}
                </div>
              </div>
              <p className="font-bold text-slate-800 text-sm line-clamp-2">{product.name}</p>
              <div className="mt-auto flex justify-between items-center text-xs text-slate-400">
                <span>{categories.find(c => c.id === product.categoryId)?.name}</span>
                <i className="fas fa-plus-circle text-indigo-500 group-hover:scale-125 transition"></i>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart & Checkout */}
      <div className="w-full lg:w-96 bg-white rounded-2xl border shadow-sm flex flex-col sticky top-8 h-[calc(100vh-8rem)]">
        <div className="p-4 border-b">
          <h3 className="font-bold text-lg flex items-center space-x-2">
            <i className="fas fa-shopping-basket text-indigo-600"></i>
            <span>Current Order</span>
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-2">
              <i className="fas fa-shopping-cart text-5xl"></i>
              <p className="text-sm font-medium">Cart is empty</p>
            </div>
          ) : (
            cart.map(item => {
              const product = products.find(p => p.id === item.productId);
              return (
                <div key={item.productId} className="flex items-center space-x-3 group">
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={product?.image} alt={product?.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{product?.name}</p>
                    <p className="text-xs text-slate-500">{config.currency}{(item.priceAtSale * item.quantity).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center bg-slate-100 rounded-lg p-1">
                    <button onClick={() => updateQuantity(item.productId, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-white rounded transition"><i className="fas fa-minus text-[10px]"></i></button>
                    <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-white rounded transition"><i className="fas fa-plus text-[10px]"></i></button>
                  </div>
                  <button onClick={() => removeFromCart(item.productId)} className="text-slate-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100">
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 border-t bg-slate-50 space-y-3">
          <div className="flex justify-between text-sm text-slate-500">
            <span>Subtotal</span>
            <span>{config.currency}{subtotal.toFixed(2)}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Discount</span>
            <select 
              value={selectedDiscountId}
              onChange={(e) => setSelectedDiscountId(e.target.value)}
              className="bg-transparent font-medium text-indigo-600 focus:outline-none cursor-pointer"
            >
              {discounts.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-between text-sm text-slate-500">
            <span>Tax ({(config.taxRate * 100).toFixed(0)}%)</span>
            <span>{config.currency}{taxAmount.toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-lg font-bold border-t pt-3 mt-3 text-slate-800">
            <span>Total</span>
            <span style={{ color: config.themeColor }}>{config.currency}{total.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 py-3">
            <button 
              onClick={() => setPaymentType('CASH')}
              className={`py-2 rounded-lg border flex flex-col items-center transition ${paymentType === 'CASH' ? 'bg-white border-indigo-600 shadow-sm' : 'bg-white/50 border-transparent grayscale text-slate-400'}`}
            >
              <i className="fas fa-money-bill-wave mb-1"></i>
              <span className="text-[10px] font-bold uppercase">Cash</span>
            </button>
            <button 
              onClick={() => setPaymentType('DIGITAL')}
              className={`py-2 rounded-lg border flex flex-col items-center transition ${paymentType === 'DIGITAL' ? 'bg-white border-indigo-600 shadow-sm' : 'bg-white/50 border-transparent grayscale text-slate-400'}`}
            >
              <i className="fas fa-credit-card mb-1"></i>
              <span className="text-[10px] font-bold uppercase">Digital</span>
            </button>
          </div>

          <button 
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full py-4 rounded-xl font-bold text-white shadow-xl shadow-indigo-100 disabled:opacity-50 disabled:shadow-none transition transform active:scale-95"
            style={{ backgroundColor: config.themeColor }}
          >
            COMPLETE TRANSACTION
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 overflow-hidden">
            <div className="p-8 space-y-4 text-center">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto">
                <i className="fas fa-check"></i>
              </div>
              <h3 className="text-xl font-bold">Transaction Successful</h3>
              
              <div className="border-t border-dashed pt-4 text-left space-y-2 text-sm font-mono text-slate-600">
                <div className="text-center mb-4">
                  <p className="font-bold text-slate-800">{config.name}</p>
                  <p>Order #{lastOrder.id.split('-')[1]}</p>
                </div>
                {lastOrder.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.quantity}x {products.find(p => p.id === item.productId)?.name}</span>
                    <span>{(item.priceAtSale * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t border-dashed mt-2 pt-2">
                  <div className="flex justify-between"><span>Subtotal</span><span>{lastOrder.subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Discount</span><span>-{lastOrder.discount.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Tax</span><span>{lastOrder.tax.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-slate-800 text-lg mt-1 border-t pt-1">
                    <span>TOTAL</span>
                    <span>{config.currency}{lastOrder.total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-center pt-4 text-[10px] uppercase text-slate-400">
                  <p>Paid via {lastOrder.paymentType}</p>
                  <p>{new Date().toLocaleString()}</p>
                  <p className="mt-2 tracking-widest">THANK YOU FOR YOUR BUSINESS</p>
                </div>
              </div>
            </div>
            <div className="flex p-4 gap-2 bg-slate-50">
              <button 
                onClick={() => window.print()} 
                className="flex-1 py-3 rounded-lg border border-slate-200 font-bold text-slate-600 hover:bg-white transition"
              >
                PRINT
              </button>
              <button 
                onClick={() => setShowReceipt(false)}
                className="flex-1 py-3 rounded-lg text-white font-bold transition"
                style={{ backgroundColor: config.themeColor }}
              >
                DONE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierPOS;
