
import React, { useState, useEffect, useMemo } from 'react';
import { FoodItem, CartItem, Restaurant, FoodCategory, ChatMessage } from './types';
import { CATEGORIES, RESTAURANTS } from './constants';
import { StarIcon, ClockIcon, CartIcon, PlusIcon, TrashIcon, CloseIcon, SendIcon } from './components/Icon';
import { getSmartRecommendations, parseOrderingIntent } from './services/geminiService';

const App: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'All'>('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isCheckoutStep, setIsCheckoutStep] = useState(false);

  // Filter logic
  const filteredRestaurants = useMemo(() => {
    return RESTAURANTS.filter(res => {
      const matchesCategory = selectedCategory === 'All' || res.categories.includes(selectedCategory as FoodCategory);
      const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           res.items.some(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Cart logic
  const addToCart = (item: FoodItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // AI Logic
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsAiLoading(true);

    try {
      // Logic for adding to cart via text
      if (chatInput.toLowerCase().includes('add') || chatInput.toLowerCase().includes('order')) {
        const result = await parseOrderingIntent(chatInput);
        if (result.itemsToOrder.length > 0) {
          result.itemsToOrder.forEach((order: any) => {
            const item = RESTAURANTS.flatMap(r => r.items).find(i => i.id === order.itemId);
            if (item) {
              for (let k = 0; k < order.quantity; k++) {
                addToCart(item);
              }
            }
          });
        }
        setChatMessages(prev => [...prev, { role: 'model', text: result.message }]);
      } else {
        const recommendation = await getSmartRecommendations(chatInput);
        setChatMessages(prev => [...prev, { role: 'model', text: recommendation || "I couldn't find anything matching that." }]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'model', text: "Oops, something went wrong. Try again!" }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white font-bold text-xl">C</div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-800">Crave<span className="text-orange-500">Dash</span> AI</h1>
          </div>

          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="Search restaurants or dishes..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full focus:ring-2 focus:ring-orange-500 outline-none transition-all"
              />
              <svg className="w-5 h-5 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
          </div>

          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2.5 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
          >
            <CartIcon className="w-6 h-6 text-slate-700" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full ring-2 ring-white">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 md:px-8">
        {/* Categories */}
        <div className="flex space-x-4 overflow-x-auto pb-6 custom-scrollbar">
          <button 
            onClick={() => setSelectedCategory('All')}
            className={`flex-shrink-0 px-6 py-2 rounded-full font-semibold transition-all ${selectedCategory === 'All' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'bg-white border border-slate-200 text-slate-600 hover:border-orange-500'}`}
          >
            All
          </button>
          {CATEGORIES.map(cat => (
            <button 
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`flex-shrink-0 px-6 py-2 rounded-full font-semibold flex items-center space-x-2 transition-all ${selectedCategory === cat.name ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'bg-white border border-slate-200 text-slate-600 hover:border-orange-500'}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Hero Section */}
        <section className="relative h-64 md:h-80 rounded-3xl overflow-hidden mb-12 group">
          <img src="https://picsum.photos/seed/foodhero/1200/600" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Delicious Food" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent flex flex-col justify-center px-8 md:px-16">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4">Crave it.<br/>Dash it. <span className="text-orange-400 underline underline-offset-8">AI-Guided.</span></h2>
            <p className="text-white/80 text-lg mb-6 max-w-sm">Order from your favorite restaurants with a dash of intelligence.</p>
            <button 
              className="bg-orange-500 text-white px-8 py-3 rounded-full font-bold w-fit hover:bg-orange-600 transition-colors shadow-xl"
              onClick={() => {
                const aiEl = document.getElementById('ai-concierge');
                aiEl?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Try AI Concierge
            </button>
          </div>
        </section>

        {/* Restaurant List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRestaurants.map(res => (
            <div key={res.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 group">
              <div className="relative h-48">
                <img src={res.image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={res.name} />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center space-x-1 shadow-sm">
                  <StarIcon className="w-4 h-4 text-orange-500" />
                  <span className="font-bold text-sm text-slate-800">{res.rating}</span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-slate-800">{res.name}</h3>
                  <div className="flex items-center text-slate-500 text-sm font-medium">
                    <ClockIcon className="w-4 h-4 mr-1" />
                    {res.deliveryTime}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-6">
                  {res.categories.map(c => (
                    <span key={c} className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md">{c}</span>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Popular Items</h4>
                  {res.items.slice(0, 2).map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl hover:bg-orange-50 transition-colors cursor-pointer group/item" onClick={() => addToCart(item)}>
                      <div className="flex items-center space-x-3">
                        <img src={item.image} className="w-12 h-12 rounded-xl object-cover" alt={item.name} />
                        <div>
                          <p className="font-bold text-slate-800 leading-none mb-1">{item.name}</p>
                          <p className="text-sm text-orange-600 font-bold">${item.price}</p>
                        </div>
                      </div>
                      <button className="p-2 bg-white rounded-full shadow-sm text-orange-500 hover:bg-orange-500 hover:text-white transition-all">
                        <PlusIcon className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Concierge Section */}
        <section id="ai-concierge" className="mt-20 bg-slate-900 rounded-[40px] overflow-hidden p-8 md:p-12 text-white shadow-2xl relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
          <div className="relative z-10 flex flex-col lg:flex-row gap-12">
            <div className="lg:w-1/3">
              <div className="inline-block px-4 py-1 bg-orange-500 rounded-full text-xs font-bold uppercase tracking-widest mb-6">Beta</div>
              <h2 className="text-4xl font-extrabold mb-6 leading-tight">Your Smart<br/>Food Concierge</h2>
              <p className="text-slate-400 text-lg mb-8">Not sure what to eat? Describe your mood, cravings, or dietary needs. I'll pick the perfect meal for you.</p>
              
              <div className="space-y-4">
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer" onClick={() => setChatInput("I'm feeling like something spicy and light from Sushi Zen.")}>
                  <p className="text-sm text-slate-300">"Suggest something spicy but light from Sushi Zen."</p>
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer" onClick={() => setChatInput("I want a hearty burger for lunch under $15.")}>
                  <p className="text-sm text-slate-300">"I want a hearty burger for lunch under $15."</p>
                </div>
              </div>
            </div>

            <div className="lg:w-2/3 flex flex-col bg-slate-800/50 backdrop-blur-md rounded-3xl border border-white/10 h-[500px]">
              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {chatMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                    <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mb-4">
                      <SendIcon className="w-8 h-8 text-white rotate-45" />
                    </div>
                    <p className="text-lg">Ask me anything about the menu!</p>
                  </div>
                )}
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-4 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-orange-500 text-white rounded-br-none' : 'bg-slate-700 text-slate-200 rounded-bl-none border border-white/5'}`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-700 px-4 py-3 rounded-2xl flex space-x-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                )}
              </div>
              <form onSubmit={handleChatSubmit} className="p-4 border-t border-white/10 flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Tell me what you crave..." 
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-orange-500 outline-none text-white"
                />
                <button 
                  disabled={isAiLoading}
                  className="p-3 bg-orange-500 rounded-2xl hover:bg-orange-600 transition-colors disabled:opacity-50"
                >
                  <SendIcon className="w-6 h-6" />
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Cart Slider */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsCartOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-slate-800">Your Order</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <CloseIcon className="w-6 h-6 text-slate-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <CartIcon className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Cart is empty</h3>
                  <p className="text-slate-500">Your favorite food is waiting for you to discover it!</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <img src={item.image} className="w-20 h-20 rounded-2xl object-cover flex-shrink-0" alt={item.name} />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-slate-800">{item.name}</h4>
                        <p className="text-sm text-slate-500 line-clamp-1">{item.description}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center space-x-3 bg-slate-100 rounded-lg px-2 py-1">
                          <button onClick={() => updateQuantity(item.id, -1)} className="text-slate-500 hover:text-orange-500 font-bold px-1">−</button>
                          <span className="text-sm font-bold text-slate-700 min-w-[20px] text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="text-slate-500 hover:text-orange-500 font-bold px-1">+</button>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="font-bold text-slate-800">${(item.price * item.quantity).toFixed(2)}</span>
                          <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                            <TrashIcon className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Delivery Fee</span>
                    <span>$2.99</span>
                  </div>
                  <div className="flex justify-between text-xl font-extrabold text-slate-800 pt-2 border-t border-slate-200">
                    <span>Total</span>
                    <span className="text-orange-600">${(cartTotal + 2.99).toFixed(2)}</span>
                  </div>
                </div>
                <button 
                  className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold text-lg hover:bg-orange-600 transition-all shadow-lg shadow-orange-200"
                  onClick={() => setIsCheckoutStep(true)}
                >
                  Confirm Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Cart (Mobile) */}
      {cart.length > 0 && !isCartOpen && (
        <button 
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 md:hidden bg-orange-500 text-white px-8 py-4 rounded-full font-bold shadow-2xl shadow-orange-500/40 z-40 flex items-center space-x-3 animate-bounce"
        >
          <CartIcon className="w-6 h-6" />
          <span>View Cart • ${cartTotal.toFixed(2)}</span>
        </button>
      )}

      {/* Checkout Success Modal */}
      {isCheckoutStep && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"></div>
          <div className="relative bg-white rounded-[40px] p-8 md:p-12 max-w-lg w-full text-center shadow-2xl">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-800 mb-4">Order Placed!</h2>
            <p className="text-slate-500 mb-8">Your meal is being prepared with care and will be with you in <span className="text-orange-500 font-bold">25-30 minutes</span>.</p>
            <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-left">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Order Summary</h4>
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">{item.quantity}x {item.name}</span>
                  <span className="font-bold text-slate-800">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <button 
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-colors"
              onClick={() => {
                setCart([]);
                setIsCheckoutStep(false);
                setIsCartOpen(false);
              }}
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
