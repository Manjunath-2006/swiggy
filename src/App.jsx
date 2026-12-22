import { useEffect, useRef, useState } from 'react'
import {
  BadgeCheck, Bell, ChevronDown, ChevronRight, CircleDollarSign, Clock3,
  Copy, CupSoda, Gift, Home, MapPin, MessageCircle, Minus, Navigation,
  Plus, QrCode, ReceiptIndianRupee, Search, ShieldCheck, Sparkles,
  TicketCheck, Truck, Users, UtensilsCrossed, Wallet, X, Zap
} from 'lucide-react'

const preset = '4 friends, max ₹220/head, 2 veg EatRight high-protein bowls + 2 chicken biryanis + Instamart cold drinks, Main Gate Pod 1 by 9:30 PM'
const foodItems = [
  { name: 'High-Protein Paneer Tikka Bowl', owner: 'Aarav', price: 215, veg: true, protein: true },
  { name: 'Grilled Tofu & Quinoa Protein Bowl', owner: 'Priya', price: 210, veg: true, protein: true },
  { name: 'Hyderabadi Chicken Dum Biryani', owner: 'Rohan', price: 225, veg: false },
  { name: 'Hyderabadi Chicken Dum Biryani', owner: 'Meera', price: 225, veg: false },
]

function App() {
  const [screen, setScreen] = useState(1)
  const [campus, setCampus] = useState('Main Gate Drop-Pod 1 — OTP Pickup')
  const [pot, setPot] = useState(() => Number(localStorage.getItem('swiggy-pot')) || 140)
  const [logs, setLogs] = useState([])
  const [toast, setToast] = useState('')
  const [guide, setGuide] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState(() => window.innerWidth >= 768)
  const [chat, setChat] = useState('')
  const [pipeline, setPipeline] = useState([])
  const [cartReady, setCartReady] = useState(false)
  const [cartLoading, setCartLoading] = useState(false)
  const [coldDrinks, setColdDrinks] = useState(false)
  const [paid, setPaid] = useState({ Aarav: false, Priya: false, Rohan: false, Meera: false })
  const [paymentMode, setPaymentMode] = useState('')
  const [seconds, setSeconds] = useState(600)
  const [straggler, setStraggler] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [trackingStep, setTrackingStep] = useState(0)
  const [outingReady, setOutingReady] = useState(false)
  const [outingLoading, setOutingLoading] = useState(false)
  const [bookingDone, setBookingDone] = useState(false)
  const logEnd = useRef(null)

  useEffect(() => localStorage.setItem('swiggy-pot', pot), [pot])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(id)
  }, [toast])
  useEffect(() => {
    if (screen !== 3 || seconds <= 0) return
    const id = setInterval(() => setSeconds(v => Math.max(0, v - 1)), 1000)
    return () => clearInterval(id)
  }, [screen, seconds])
  useEffect(() => logEnd.current?.scrollIntoView({ behavior: 'smooth' }), [logs])

  const notify = message => setToast(message)

  const addLog = (endpoint, tool, args, data, latency = 140) => {
    const now = new Date()
    setLogs(prev => [...prev, {
      id: Date.now() + Math.random(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      endpoint, tool, args, latency,
      response: { success: true, data },
    }])
  }

  const runConcierge = text => {
    setCartLoading(true)
    setCartReady(false)
    setPipeline([])
    const steps = [
      ['https://mcp.swiggy.com/food', 'get_addresses', { college: 'Campus', intent: 'otp_pickup' }, { addresses: [{ label: 'Main Gate Drop-Pod 1', otpPickup: true }] }],
      ['https://mcp.swiggy.com/food', 'search_restaurants', { query: 'EatRight bowls biryani', maxPerHead: 220 }, { restaurants: ['High Protein Kitchen', 'Hyderabadi Biryani Co.'] }],
      ['https://mcp.swiggy.com/food', 'search_menu', { squadSize: 4, veg: 2, chicken: 2 }, { items: 4, curated: true }],
      ['https://mcp.swiggy.com/im', 'search_products', { query: 'cold drinks ice pack', quantity: 4 }, { products: ['Cold Drinks 4-pack', 'Ice Pack'], optionalPrice: 140 }],
      ['https://mcp.swiggy.com/food', 'fetch_food_coupons', { cartValue: 875, campus: 'Student Rewards' }, { coupons: ['SQUADCPN'] }],
      ['https://mcp.swiggy.com/food', 'apply_food_coupon', { code: 'SQUADCPN', cartValue: 875 }, { discount: 0, platformSurcharge: 0, status: 'applied' }],
    ]
    steps.forEach((step, index) => {
      setTimeout(() => {
        setPipeline(prev => [...prev, step[1]])
        addLog(step[0], step[1], step[2], step[3], 90 + index * 37)
        if (index === steps.length - 1) {
          setTimeout(() => {
            setCartReady(true)
            setCartLoading(false)
          }, 420)
        }
      }, index * 250)
    })
  }

  const submitChat = value => {
    if (!value.trim()) return
    runConcierge(value)
  }

  const shareInvite = async () => {
    try {
      await navigator.clipboard.writeText('https://swy.gg/student/squad/hostel-meal-4829')
      notify('Squad invite link copied for hostel WhatsApp group')
    } catch {
      notify('Squad invite link ready to share')
    }
  }

  const payAarav = mode => {
    setPaymentMode(mode)
    addLog('https://mcp.swiggy.com/food', 'get_payment_options', { user: 'Aarav', amount: 238, modes: ['UPI', 'SWIGGY_MONEY'] }, { options: ['UPI Intent / QR', '1-Tap Swiggy Money'], bridgeUrl: 'swiggy://pay?ref=SQUAD4829&amount=238' }, 118)
    if (mode === 'money') {
      setTimeout(() => setPaid(p => ({ ...p, Aarav: true })), 350)
    }
  }

  const markAaravPaid = () => setPaid(p => ({ ...p, Aarav: true }))

  const simulateFriends = () => {
    ;['Priya', 'Rohan', 'Meera'].forEach((name, i) => {
      setTimeout(() => setPaid(p => ({ ...p, [name]: true })), i * 650)
    })
  }

  const placeOrder = () => {
    setConfirm(false)
    addLog('https://mcp.swiggy.com/food', 'get_food_orders', { status: 'active', idempotencyCheck: true }, { duplicateOrders: 0, safeToPlace: true }, 102)
    addLog('https://mcp.swiggy.com/food', 'place_food_order', { address: campus, cartTotal: coldDrinks ? 1015 : 875, deliveryFee: 64, confirmation: 'human_confirmed', sandbox: true }, { orderId: 'SWG-SQD-4829', status: 'confirmed', nonCancellableChargeSkipped: true }, 184)
    setPot(175)
    setTimeout(() => setScreen(4), 500)
  }

  const runOuting = () => {
    setOutingLoading(true)
    setBookingDone(false)
    const calls = [
      ['https://mcp.swiggy.com/dineout', 'search_restaurants_dineout', { partySize: 6, area: 'Campus' }, { restaurants: [{ name: 'The Terrace Bistro', estimatedBill: 2100 }] }],
      ['https://mcp.swiggy.com/dineout', 'get_available_slots', { restaurant: 'The Terrace Bistro', date: 'Saturday', time: '20:00' }, { slots: ['8:00 PM'] }],
      ['https://mcp.swiggy.com/scenes', 'discover_events', { category: 'Comedy', date: 'Saturday' }, { events: [{ title: 'Campus Comedy Night Live', tickets: 600, showTime: '9:30 PM' }] }],
    ]
    calls.forEach((call, i) => setTimeout(() => addLog(call[0], call[1], call[2], call[3], 120 + i * 42), i * 350))
    setTimeout(() => { setOutingReady(true); setOutingLoading(false) }, 1150)
  }

  const bookOuting = () => {
    addLog('https://mcp.swiggy.com/dineout', 'book_table', { restaurant: 'The Terrace Bistro', size: 6, slot: '8:00 PM' }, { bookingId: 'DINE-SQD-6', status: 'confirmed' }, 190)
    addLog('https://mcp.swiggy.com/scenes', 'place_event_order', { event: 'Campus Comedy Night Live', quantity: 6, amount: 600, split: '6-way UPI' }, { orderId: 'SCENE-SQD-6', status: 'confirmed', qr: 'SQD-SAT-4829' }, 210)
    setPot(0)
    setBookingDone(true)
  }

  const resetDemo = () => {
    setScreen(1); setPot(140); setPaid({ Aarav: false, Priya: false, Rohan: false, Meera: false })
    setSeconds(600); setCartReady(false); setPipeline([]); setLogs([]); setColdDrinks(false)
    setStraggler(false); setTrackingStep(0); setOutingReady(false); setBookingDone(false); setPaymentMode('')
  }

  const allPaidReady = straggler ? paid.Aarav && paid.Priya && paid.Rohan : Object.values(paid).every(Boolean)
  const countdown = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

  return (
    <div className="h-screen min-h-[680px] overflow-hidden bg-[#edf1f4] text-[#1c1c1c]">
      <header className="fixed left-0 right-0 top-0 z-50 h-12 border-b border-white/10 bg-[#1c1c1c] px-3 md:px-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <div className="h-7 w-7 rounded-lg bg-[#FC8019] grid place-items-center font-black">S</div>
          <span className="font-extrabold tracking-tight">Swiggy <span className="text-[#FC8019]">Squad</span></span>
          <span className="hidden sm:inline text-[10px] text-white/50 ml-2">Student Rewards Demo</span>
        </div>
        <button onClick={() => setGuide(v => !v)} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/10 flex items-center gap-1.5">
          <Sparkles size={13} className="text-[#FC8019]" /> Demo Guide
        </button>
        <button onClick={() => setInspectorOpen(v => !v)} className="absolute right-[112px] top-2 md:hidden rounded-full border border-white/15 bg-white/5 px-2 py-1.5 text-[10px] font-bold text-white">
          Console
        </button>
      </header>

      {guide && <div className="fixed right-3 top-14 z-[60] w-[260px] rounded-2xl border border-[#e5e7eb] bg-white p-3 shadow-2xl">
        <div className="mb-2 flex items-center justify-between"><b className="text-sm">2-minute walkthrough</b><button onClick={() => setGuide(false)}><X size={16}/></button></div>
        {[['1', 'Squad Hub', 1], ['2', 'AI Concierge', 2], ['3', 'Split & Pay', 3], ['4', 'Drop-Pod Tracker', 4], ['5', 'Outing Flywheel', 5]].map(([n,label,s]) =>
          <button key={n} onClick={() => setScreen(s)} className={`w-full flex items-center gap-2 rounded-xl px-2 py-2 text-left text-xs ${screen===s?'bg-[#fff4ea] text-[#FC8019]':'hover:bg-[#f8f9fa]'}`}>
            <span className="h-6 w-6 rounded-full bg-[#1c1c1c] text-white grid place-items-center text-[10px]">{n}</span><b>{label}</b>
          </button>)}
      </div>}

      <main className="pt-12 h-full flex">
        <section className="relative flex-1 min-w-0 flex justify-center bg-[radial-gradient(circle_at_top,#fff8f1,transparent_55%)]">
          <div className="relative h-full w-full max-w-[430px] bg-[#f8f9fa] overflow-hidden shadow-[0_0_40px_rgba(28,28,28,.12)] md:my-3 md:h-[calc(100%-24px)] md:rounded-[26px] md:border-[5px] md:border-[#202124]">
            <div className="h-full overflow-y-auto scrollbar-none pb-20">
              {screen === 1 && <ScreenHub pot={pot} campus={campus} setCampus={setCampus} setScreen={setScreen} shareInvite={shareInvite} />}
              {screen === 2 && <ScreenConcierge pipeline={pipeline} cartLoading={cartLoading} cartReady={cartReady} chat={chat} setChat={setChat} submitChat={submitChat} runConcierge={runConcierge} coldDrinks={coldDrinks} setColdDrinks={setColdDrinks} setScreen={setScreen} />}
              {screen === 3 && <ScreenCheckout seconds={countdown} paid={paid} paymentMode={paymentMode} payAarav={payAarav} markAaravPaid={markAaravPaid} simulateFriends={simulateFriends} straggler={straggler} setStraggler={setStraggler} allPaidReady={allPaidReady} setConfirm={setConfirm} coldDrinks={coldDrinks} />}
              {screen === 4 && <ScreenTracker trackingStep={trackingStep} setTrackingStep={setTrackingStep} setScreen={setScreen} />}
              {screen === 5 && <ScreenOuting outingReady={outingReady} outingLoading={outingLoading} runOuting={runOuting} bookingDone={bookingDone} bookOuting={bookOuting} resetDemo={resetDemo} pot={pot} />}
            </div>
            <BottomNav screen={screen} setScreen={setScreen} />
          </div>
        </section>

        <button onClick={() => setInspectorOpen(v => !v)} className={`hidden md:flex absolute z-40 right-3 top-14 h-9 items-center gap-2 rounded-full border border-[#2f3439] bg-[#181b1f] px-3 text-xs font-bold text-white shadow-xl ${inspectorOpen?'mr-[390px]':''}`}>
          <QrCode size={14}/>{inspectorOpen?'Hide Inspector':'Show Inspector'}
        </button>
        {inspectorOpen && <Inspector logs={logs} logEnd={logEnd} setInspectorOpen={setInspectorOpen} />}
      </main>

      {confirm && <ConfirmModal onClose={() => setConfirm(false)} onConfirm={placeOrder} coldDrinks={coldDrinks} />}
      {toast && <div className="toast-in fixed bottom-24 left-1/2 z-[100] -translate-x-1/2 rounded-xl bg-[#1c1c1c] px-4 py-3 text-sm font-bold text-white shadow-2xl flex items-center gap-2 whitespace-nowrap"><BadgeCheck size={17} className="text-[#1BA672]"/>{toast}</div>}
    </div>
  )
}

function ScreenHub({ pot, campus, setCampus, setScreen, shareInvite }) {
  return (
    <div className="px-4 pt-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1 rounded-full bg-[#eaf8f1] px-2 py-1 text-[9px] font-black text-[#16835b]"><BadgeCheck size={12}/> SWIGGY STUDENT REWARDS · VERIFIED COLLEGE ID</div>
        </div>
        <button className="relative rounded-full bg-white p-2 shadow-sm"><Bell size={16}/><span className="absolute right-1 top-1 h-2 w-2 rounded-full border border-white bg-[#FC8019]"/></button>
      </div>
      <label className="mb-3 flex items-center justify-between rounded-xl border border-[#e6e8eb] bg-white px-3 py-2 shadow-sm">
        <span className="flex items-center gap-2 text-xs"><MapPin size={15} className="text-[#FC8019]"/><select value={campus} onChange={e=>setCampus(e.target.value)} className="max-w-[300px] bg-transparent font-bold outline-none"><option>Main Gate Drop-Pod 1 — OTP Pickup</option><option>North Hostel Gate — OTP Pickup</option><option>Library Drop-Pod 2 — OTP Pickup</option></select></span>
        <ChevronDown size={14} className="text-[#777]"/>
      </label>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#e86710] p-4 text-white shadow-[0_10px_25px_rgba(252,128,25,.25)]">
        <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full border-[18px] border-white/10"/>
        <div className="flex items-start justify-between"><div><p className="text-[11px] font-bold text-white/80">SHARED SQUAD DINECASH POT</p><div className="mt-1 text-4xl font-black">₹{pot}</div></div><CircleDollarSign size={32} className="text-white/70"/></div>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/12 px-2 py-1.5 text-[10px]"><Gift size={13}/><span>{pot===140?'Earn ₹35 after your next Squad order':'Ready to spend on your weekend outing'}</span></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={()=>setScreen(2)} className="group rounded-2xl border border-[#f0e1d4] bg-white p-3 text-left shadow-sm hover:border-[#FC8019]">
          <div className="mb-3 flex h-10 w-10 items-center rounded-xl bg-[#fff1e7] text-[#FC8019] items-center justify-center"><UtensilsCrossed size={21}/></div>
          <h3 className="text-sm font-black leading-4">Start Hostel<br/>Meal Squad</h3>
          <p className="mt-2 text-[10px] font-bold text-[#1BA672]">65.5% delivery saved</p>
          <ChevronRight size={17} className="ml-auto mt-1 text-[#FC8019]"/>
        </button>
        <button onClick={()=>setScreen(5)} className="group rounded-2xl border border-[#dfeee7] bg-white p-3 text-left shadow-sm hover:border-[#1BA672]">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#1BA672]"><TicketCheck size={21}/></div>
          <h3 className="text-sm font-black leading-4">Plan Weekend<br/>Outing Squad</h3>
          <p className="mt-2 text-[10px] font-bold text-[#1BA672]">Pot + 20% rewards</p>
          <ChevronRight size={17} className="ml-auto mt-1 text-[#1BA672]"/>
        </button>
      </div>
      <button onClick={shareInvite} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/30 bg-[#f1fff6] py-3 text-xs font-black text-[#16835b]"><Copy size={15}/> Share WhatsApp Invite Link</button>
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-black">Tonight near campus</h3><span className="text-[10px] font-bold text-[#FC8019]">See all</span></div>
        <div className="flex gap-3 overflow-x-auto scrollbar-none">
          <RestaurantCard title="High Protein Kitchen" offer="₹125 off" time="25 min"/>
          <RestaurantCard title="Biryani by Kilo" offer="Free delivery" time="30 min"/>
        </div>
      </div>
    </div>
  )
}

function RestaurantCard({ title, offer, time }) {
  return <div className="min-w-[150px] overflow-hidden rounded-xl border border-[#eceef0] bg-white">
    <div className="h-16 bg-gradient-to-br from-[#ffb15b] to-[#ef6c20] p-2 text-xs font-black text-white"><UtensilsCrossed size={23}/></div>
    <div className="p-2"><b className="block text-xs">{title}</b><div className="mt-1 flex justify-between text-[9px]"><span className="font-bold text-[#FC8019]">{offer}</span><span>{time}</span></div></div>
  </div>
}

function ScreenConcierge({ pipeline, cartLoading, cartReady, chat, setChat, submitChat, runConcierge, coldDrinks, setColdDrinks, setScreen }) {
  return (
    <div className="px-4 pt-4">
      <div className="mb-3 flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#1c1c1c] text-[#FC8019]"><Sparkles size={18}/></div><div><h2 className="text-base font-black">AI Squad Concierge</h2><p className="text-[10px] text-[#777]">Orchestrating Food + Instamart</p></div></div>
      <button onClick={()=>submitChat(preset)} className="w-full rounded-xl border border-[#f5d4b8] bg-[#fff8f1] p-3 text-left text-xs font-bold leading-4 text-[#69421f]"><Sparkles size={13} className="mr-1 inline text-[#FC8019]"/>{preset}</button>
      {cartLoading && <div className="mt-3 rounded-xl border border-[#eceef0] bg-white p-3">
        <p className="mb-2 text-[10px] font-black text-[#777]">MCP EXECUTION PIPELINE</p>
        <div className="grid grid-cols-3 gap-1.5">
          {['get_addresses','search_restaurants','search_menu','search_products','fetch_food_coupons','apply_food_coupon'].map((step,i)=><div key={step} className={`rounded-lg px-1 py-2 text-center text-[8px] font-bold ${pipeline.includes(step)?'bg-[#eaf8f1] text-[#16835b]':'bg-[#f3f4f5] text-[#aaa]'}`}>{pipeline.includes(step)?'✓ ':''}{step}</div>)}
        </div>
      </div>}
      {cartReady && <PooledCart coldDrinks={coldDrinks} setColdDrinks={setColdDrinks} />}
      <div className="fixed bottom-[76px] left-1/2 z-30 w-[calc(min(430px,100vw)-24px)] -translate-x-1/2 rounded-2xl border border-[#eceef0] bg-white p-2 shadow-xl">
        <div className="flex gap-2"><input value={chat} onChange={e=>setChat(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submitChat(chat)} placeholder="Tell the AI your squad plan..." className="min-w-0 flex-1 rounded-xl bg-[#f5f6f7] px-3 text-xs outline-none"/><button onClick={()=>submitChat(chat||preset)} className="grid h-10 w-10 place-items-center rounded-xl bg-[#FC8019] text-white"><ChevronRight size={19}/></button></div>
      </div>
      {cartReady && <button onClick={()=>setScreen(3)} className="mt-3 mb-3 w-full rounded-xl bg-[#FC8019] py-3 text-sm font-black text-white shadow-lg">Lock Cart & Split Bill →</button>}
    </div>
  )
}

function PooledCart({ coldDrinks, setColdDrinks }) {
  return <div className="mt-3 rounded-2xl border border-[#eceef0] bg-white p-3">
    <div className="mb-2 flex items-center justify-between"><h3 className="text-sm font-black">Pooled Squad Cart</h3><span className="rounded-full bg-[#eaf8f1] px-2 py-1 text-[9px] font-black text-[#16835b]"><ShieldCheck size={10} className="mr-1 inline"/>UNDER ₹1,000 MCP CAP</span></div>
    {foodItems.map((item,i)=><div key={i} className="flex items-center gap-2 border-b border-[#f1f2f3] py-2"><span className={`h-3 w-3 rounded-sm border-2 ${item.veg?'border-[#16835b]':'border-[#d64b35]'} grid place-items-center`}><span className={`h-1.5 w-1.5 rounded-full ${item.veg?'bg-[#16835b]':'bg-[#d64b35]'}`}/></span><div className="min-w-0 flex-1"><div className="text-[11px] font-bold">{item.owner}: {item.name}</div>{item.protein&&<span className="mt-1 inline-block rounded-full bg-[#eaf8f1] px-1.5 py-0.5 text-[8px] font-black text-[#16835b]">EatRight High-Protein</span>}</div><b className="text-xs">₹{item.price}</b></div>)}
    <div className="mt-2 flex items-center justify-between rounded-lg bg-[#f8f9fa] px-2 py-2 text-[10px]"><span><b>SQUADCPN</b> · + ₹0 platform surcharge</span><b className="text-[#1BA672]">APPLIED</b></div>
    <label className="mt-2 flex items-center gap-2 rounded-xl border border-[#eceef0] p-2"><CupSoda size={18} className="text-[#FC8019]"/><div className="flex-1"><b className="block text-[11px]">4x Cold Drinks & Ice Pack</b><span className="text-[9px] text-[#777]">Optional Instamart add-on</span></div><b className="text-xs">₹140</b><input type="checkbox" checked={coldDrinks} onChange={e=>setColdDrinks(e.target.checked)} className="accent-[#FC8019]"/></label>
    <div className="mt-2 rounded-xl bg-[#fff7eb] p-2">
      <div className="text-[9px] font-black uppercase text-[#9a5d22]">Live fulfilment arbitrage</div>
      <p className="mt-1 text-[11px]"><b>Solo:</b> ₹48/person (₹192) → <b className="text-[#1BA672]">Squad:</b> ₹16/person (₹64)</p>
      <div className="mt-1 flex items-center justify-between"><span className="text-[10px] font-black text-[#FC8019]">65.5% Cost Saved</span><span className="rounded-full bg-[#dcae35] px-2 py-1 text-[9px] font-black text-white">+₹35 Squad DineCash</span></div>
    </div>
  </div>
}

function ScreenCheckout({ seconds, paid, paymentMode, payAarav, markAaravPaid, simulateFriends, straggler, setStraggler, allPaidReady, setConfirm, coldDrinks }) {
  const shares = [{n:'Aarav',d:'215 + share',p:'~₹238'},{n:'Priya',d:'210 + share',p:'~₹233'},{n:'Rohan',d:'225 + share',p:'~₹248'},{n:'Meera',d:'225 + share',p:'~₹248'}]
  return <div className="px-4 pt-4">
    <div className="flex items-center justify-between"><div><p className="text-[10px] font-black text-[#777]">ZERO-HOST-TAX</p><h2 className="text-lg font-black">Split Checkout</h2></div><div className="rounded-xl bg-[#1c1c1c] px-3 py-2 text-center text-white"><Clock3 size={13} className="mr-1 inline text-[#FC8019]"/><b className="text-lg">{seconds}</b><p className="text-[8px]">AUTO-LOCK</p></div></div>
    <div className="mt-2 rounded-xl border border-[#fde2c7] bg-[#fff8f1] p-2 text-[9px] text-[#7a4d25]">Paid members auto-dispatch when timer ends; unpaid items drop cleanly.</div>
    <div className="mt-3 space-y-2">{shares.map(({n,d,p})=>n==='Meera'&&straggler&&seconds==='00:00'?null:<div key={n} className="flex items-center gap-2 rounded-xl border border-[#eceef0] bg-white p-2"><div className="grid h-8 w-8 place-items-center rounded-full bg-[#edf1f4] text-xs font-black">{n[0]}</div><div className="flex-1"><b className="text-xs">{n}</b><p className="text-[9px] text-[#777]">{d} · ₹16 split delivery</p></div><b className="text-xs">{p}</b><span className={`rounded-full px-2 py-1 text-[8px] font-black ${paid[n]?n==='Meera'&&straggler?'bg-[#fff0ed] text-[#c44':'bg-[#eaf8f1] text-[#16835b]':'bg-[#f2f3f4] text-[#777]'}`}>{paid[n]?'PAID':n==='Meera'&&straggler?'AT-RISK':'UNPAID'}</span></div>)}</div>
    <div className="mt-3 rounded-2xl border border-[#eceef0] bg-white p-3">
      <h3 className="text-sm font-black">Pay My Share (Aarav)</h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button onClick={()=>payAarav('upi')} className={`rounded-xl border p-2 text-xs font-bold ${paymentMode==='upi'?'border-[#FC8019] bg-[#fff8f1]':'border-[#eceef0]'}`}><QrCode size={16} className="mx-auto mb-1"/>UPI Intent / QR</button>
        <button onClick={()=>payAarav('money')} className={`rounded-xl border p-2 text-xs font-bold ${paymentMode==='money'?'border-[#FC8019] bg-[#fff8f1]':'border-[#eceef0]'}`}><Wallet size={16} className="mx-auto mb-1"/>Swiggy Money</button>
      </div>
      {paymentMode==='upi'&&<div className="mt-3 rounded-xl bg-[#f8f9fa] p-3 text-center"><div className="mx-auto h-24 w-24 rounded-lg border-4 border-white bg-[repeating-linear-gradient(45deg,#1c1c1c_0_4px,white_4px_8px)] shadow" /><p className="mt-2 text-[9px] font-bold">UPI QR · ₹238 · SQUAD4829</p><button onClick={markAaravPaid} className="mt-2 text-[10px] font-black text-[#FC8019]">Open bridgeUrl / Mark Paid</button></div>}
      {paymentMode==='money'&&<div className="mt-2 rounded-lg bg-[#eaf8f1] px-2 py-2 text-[10px] font-bold text-[#16835b]">✓ ₹238 deducted from Swiggy Money</div>}
    </div>
    <button onClick={simulateFriends} className="mt-3 w-full rounded-xl border border-[#dfe3e6] bg-white py-2.5 text-xs font-black"><Users size={14} className="mr-1 inline"/>Simulate Friends Paying</button>
    <label className="mt-2 flex items-center justify-between rounded-xl border border-[#eceef0] bg-white p-3"><div><b className="block text-xs">Test Straggler Auto-Drop</b><p className="text-[9px] text-[#777]">Preview Meera missing the lock</p></div><input type="checkbox" checked={straggler} onChange={e=>setStraggler(e.target.checked)} className="accent-[#FC8019]"/></label>
    {coldDrinks&&<p className="mt-2 text-center text-[9px] font-bold text-[#777]">Cart total with Instamart add-on: ₹1,015</p>}
    <button disabled={!allPaidReady} onClick={()=>setConfirm(true)} className={`mt-3 w-full rounded-xl py-3 text-sm font-black text-white ${allPaidReady?'bg-[#FC8019] shadow-lg':'bg-[#bbb]'}`}>Confirm & Place Consolidated Order</button>
  </div>
}

function ScreenTracker({ trackingStep, setTrackingStep, setScreen }) {
  const steps=['Order Confirmed','Kitchen Preparing','1 Consolidated Rider En Route','Arrived at Main Gate Drop-Pod 1']
  return <div className="px-4 pt-4">
    <div className="rounded-2xl bg-[#1c1c1c] p-3 text-white"><p className="text-[9px] font-bold text-[#FC8019]">LIVE BROADCAST</p><b className="text-sm">Tracking shared with all 4 squad members</b><div className="mt-2 flex -space-x-2">{['A','P','R','M'].map((x,i)=><span key={x} className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#1c1c1c] bg-[#FC8019] text-xs font-black">{x}</span>)}</div></div>
    <div className="mt-3 rounded-2xl border border-[#eceef0] bg-white p-3">
      <div className="space-y-0">{steps.map((step,i)=><button key={step} onClick={()=>setTrackingStep(i)} className="flex w-full items-start text-left"><div className="flex flex-col items-center"><span className={`grid h-7 w-7 place-items-center rounded-full text-[10px] font-black ${i<=trackingStep?'bg-[#1BA672] text-white':'bg-[#edf1f4] text-[#777]'}`}>{i<=trackingStep?'✓':i+1}</span>{i<3&&<span className={`h-8 w-0.5 ${i<trackingStep?'bg-[#1BA672]':'bg-[#edf1f4]'}`}/>}</div><div className="ml-2 pt-1"><b className={`text-xs ${i<=trackingStep?'text-[#1c1c1c]':'text-[#777]'}`}>{step}</b>{i===2&&i<=trackingStep&&<p className="mt-1 text-[9px] text-[#777]">Rider Akash · 8 min away</p>}</div></button>)}</div>
      <button onClick={()=>setTrackingStep(v=>Math.min(3,v+1))} className="mt-2 w-full rounded-xl bg-[#fff4ea] py-2 text-xs font-black text-[#FC8019]">Fast-Forward Delivery ⚡</button>
    </div>
    <div className="mt-3 rounded-2xl border border-[#e4e7ea] bg-white p-4 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#1BA672] text-white"><MapPin size= {24}/></div><p className="mt-2 text-[9px] font-black text-[#777]">ASSIGNED PICKUP RACK</p><b className="text-xs">Main Gate Drop-Pod #1 · Shelf B2</b><div className="mt-3 rounded-xl bg-[#1c1c1c] px-3 py-3 text-white"><p className="text-[9px]">DROP-POD PICKUP OTP</p><b className="text-3xl tracking-[.35em]">4829</b></div><p className="mt-2 text-[9px] text-[#777]">1 consolidated drop replaced 4 separate gate waits<br/><b className="text-[#1BA672]">-12 min gate idle time</b></p></div>
    {trackingStep===3&&<div className="mt-3 rounded-2xl bg-[#eaf8f1] p-3 text-center"><Gift size={20} className="mx-auto text-[#1BA672]"/><b className="mt-1 block text-sm text-[#16835b]">+₹35 Credited · New Balance ₹175</b><button onClick={()=>setScreen(5)} className="mt-2 w-full rounded-xl bg-[#1BA672] py-2.5 text-xs font-black text-white">Spend ₹175 Squad Pot on Weekend Outing →</button></div>}
  </div>
}

function ScreenOuting({ outingReady, outingLoading, runOuting, bookingDone, bookOuting, resetDemo, pot }) {
  return <div className="px-4 pt-4">
    <button onClick={runOuting} className="w-full rounded-xl border border-[#f5d4b8] bg-[#fff8f1] p-3 text-left text-xs font-bold leading-4"><Sparkles size={13} className="mr-1 inline text-[#FC8019]"/>Saturday outing for 6 friends under ₹450/head: Dineout dinner + Scenes comedy show</button>
    {outingLoading&&<div className="mt-3 rounded-xl bg-white p-3 text-center text-xs font-bold text-[#777]"><span className="pulse-ring inline-grid h-8 w-8 place-items-center rounded-full bg-[#fff4ea] text-[#FC8019]">AI</span><p className="mt-2">Searching tables, slots & events...</p></div>}
    {outingReady&&!bookingDone&&<div className="mt-3 rounded-2xl border border-[#eceef0] bg-white p-3">
      <h3 className="text-sm font-black">Weekend Squad Outing Package</h3><p className="text-[9px] text-[#777]">6 Students · Saturday</p>
      <div className="mt-3 space-y-2"><div className="rounded-xl bg-[#fff8f1] p-3"><div className="flex items-center gap-2"><UtensilsCrossed size={17} className="text-[#FC8019]"/><b className="text-xs">The Terrace Bistro</b></div><p className="mt-1 text-[10px] text-[#777]">Dineout · Table for 6 · 8:00 PM · Est. ₹2,100</p></div><div className="rounded-xl bg-[#f2f8ff] p-3"><div className="flex items-center gap-2"><TicketCheck size={17} className="text-[#356fa8]"/><b className="text-xs">Campus Comedy Night Live</b></div><p className="mt-1 text-[10px] text-[#777]">Scenes · 6x Tickets · 9:30 PM · ₹600</p></div></div>
      <div className="mt-3 border-t border-[#eceef0] pt-3 text-xs"><div className="flex justify-between"><span>Gross</span><b>₹2,700</b></div><div className="mt-1 flex justify-between text-[#16835b]"><span>Student Rewards (20% Dineout)</span><b>-₹420</b></div><div className="mt-1 flex justify-between text-[#16835b]"><span>Squad DineCash redeemed</span><b>-₹175</b></div><div className="mt-2 flex justify-between rounded-lg bg-[#fff4ea] p-2"><b>Net Total</b><b>₹2,105</b></div><p className="mt-1 text-right text-[9px] font-bold text-[#777]">₹351/student via 6-way UPI split</p></div>
      <button onClick={bookOuting} className="mt-3 w-full rounded-xl bg-[#FC8019] py-3 text-sm font-black text-white">Book & Split 6-Way</button>
    </div>}
    {bookingDone&&<div className="mt-3 rounded-2xl border border-[#eceef0] bg-white p-4 text-center"><BadgeCheck size={38} className="mx-auto text-[#1BA672]"/><h3 className="mt-2 text-lg font-black">Outing Confirmed</h3><p className="text-[10px] text-[#777]">Table & 6 comedy tickets secured</p><div className="mx-auto mt-3 h-32 w-32 rounded-xl border-8 border-white bg-[repeating-linear-gradient(45deg,#1c1c1c_0_5px,white_5px_10px)] shadow" /><p className="mt-3 text-xs font-black">Booking QR · SQD-SAT-4829</p><button onClick={resetDemo} className="mt-4 w-full rounded-xl border border-[#dfe3e6] py-2.5 text-xs font-black">Reset Demo</button></div>}
  </div>
}

function ConfirmModal({ onClose, onConfirm, coldDrinks }) {
  return <div className="fixed inset-0 z-[80] grid place-items-center bg-black/45 p-4"><div className="w-full max-w-[390px] rounded-2xl bg-white p-4 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-[9px] font-black text-[#FC8019]">HUMAN CONFIRMATION REQUIRED</p><h3 className="text-lg font-black">Place consolidated order?</h3></div><button onClick={onClose}><X size={18}/></button></div><div className="mt-3 rounded-xl bg-[#f8f9fa] p-3 text-xs"><div className="flex justify-between"><span>Cart total</span><b>₹{coldDrinks?1015:875}</b></div><div className="mt-2 flex justify-between"><span>Drop-Pod address</span><b>Main Gate #1</b></div><div className="mt-2 flex justify-between"><span>Guardrail</span><b className="text-[#16835b]">Sandbox only</b></div></div><p className="mt-3 text-[9px] leading-4 text-[#777]">This is a non-idempotent order action. In production, Swiggy MCP re-checks <code>get_food_orders</code> before placement. No real charge occurs in this sandbox.</p><button onClick={onConfirm} className="mt-3 w-full rounded-xl bg-[#FC8019] py-3 text-sm font-black text-white">Human Confirm & Place Order</button></div></div>
}

function BottomNav({ screen, setScreen }) {
  const items=[[1,Home,'Squad Hub'],[2,Sparkles,'AI Concierge'],[3,Wallet,'Split Pay'],[4,Navigation,'Drop-Pod'],[5,TicketCheck,'Dineout+Scenes']]
  return <nav className="absolute bottom-0 left-0 right-0 z-20 h-[68px] border-t border-[#eceef0] bg-white px-1 flex items-center justify-around">{items.map(([n,Icon,label])=><button key={n} onClick={()=>setScreen(n)} className={`flex min-w-[68px] flex-col items-center gap-1 text-[8px] font-bold ${screen===n?'text-[#FC8019]':'text-[#777]'}`}><Icon size={18} strokeWidth={screen===n?2.8:2}/>{label}</button>)}</nav>
}

function Inspector({ logs, logEnd, setInspectorOpen }) {
  return <aside className="fixed bottom-2 left-2 right-2 z-[70] h-[55vh] flex flex-col rounded-xl border border-[#30343a] bg-[#15181b] text-[#dfe4e7] shadow-2xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:h-full md:w-[390px] md:shrink-0 md:rounded-none md:border-y-0 md:border-r-0">
    <div className="border-b border-[#30343a] px-4 py-3"><div className="flex items-center justify-between"><div><p className="text-[9px] font-black text-[#7ee7b2]">● MCP SANDBOX MODE</p><p className="mt-1 text-[10px] text-[#aeb5bb]">Swiggy Builders Club v1 Schema</p></div><button onClick={()=>setInspectorOpen(false)} className="text-[#777]"><X size={15}/></button></div></div>
    <div className="flex-1 overflow-y-auto px-3 py-3 scrollbar-none">
      {logs.length===0&&<div className="mt-20 text-center text-xs text-[#777]"><Zap size={24} className="mx-auto mb-2 text-[#FC8019]"/>Actions will stream JSON-RPC calls here.</div>}
      {logs.map(log=><div key={log.id} className="mb-3 overflow-hidden rounded-lg border border-[#30343a] bg-[#1b1f23]"><div className="flex items-center justify-between border-b border-[#30343a] px-2 py-1.5"><span className="text-[9px] font-bold text-[#FC8019]">POST {log.endpoint}</span><span className="text-[8px] text-[#7ee7b2]">{log.latency} ms</span></div><div className="p-2 font-mono text-[9px] leading-4"><div className="text-[#9da8af]">{log.time} · <b className="text-[#79b8ff]">{log.tool}</b></div><pre className="mt-1 whitespace-pre-wrap text-[#cfd7db]">{JSON.stringify({jsonrpc:'2.0',method:log.tool,params:log.args},null,2)}</pre><pre className="mt-2 rounded bg-[#121518] p-2 whitespace-pre-wrap text-[#7ee7b2]">{JSON.stringify({jsonrpc:'2.0',result:log.response},null,2)}</pre></div></div>)}
      <div ref={logEnd}/>
    </div>
  </aside>
}

export default App
