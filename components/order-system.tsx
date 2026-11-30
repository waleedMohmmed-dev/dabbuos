'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { products, type MenuProduct } from '../lib/menu'

type CartItem = { key: string; name: string; image: string; option: string; combo: boolean; unitPrice: number; quantity: number; note: string }
type Selection = { product: MenuProduct; option: string; price: number; combo: boolean } | null
type OrderContextValue = { items: CartItem[]; openCart: () => void; addSelection: (selection: NonNullable<Selection>) => void }
const OrderContext = createContext<OrderContextValue | null>(null)
const STORAGE_KEY = 'dabbous-order-cart-v1'
const MAX_QUANTITY = 30

function parseCart(value: string | null): CartItem[] {
  if (!value) return []
  try {
    const raw: unknown = JSON.parse(value)
    if (!Array.isArray(raw)) return []
    return raw.flatMap((entry): CartItem[] => {
      if (!entry || typeof entry !== 'object') return []
      const item = entry as Partial<CartItem>
      const product = products.find((candidate) => candidate.name === item.name)
      const options = product?.priceOptions ?? (product?.price ? [{ label: 'السعر', price: product.price }] : [])
      const validOption = options.find((option) => option.label === item.option && option.price === (item.unitPrice as number) - (item.combo ? 50 : 0))
      if (!product || !validOption || (item.combo && !product.combo) || typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY || typeof item.note !== 'string' || item.note.length > 180) return []
      return [{ key: `${product.name}|${validOption.label}|${Boolean(item.combo)}|${item.note}`, name: product.name, image: product.image, option: validOption.label, combo: Boolean(item.combo), unitPrice: validOption.price + (item.combo ? 50 : 0), quantity: item.quantity, note: item.note }]
    })
  } catch { return [] }
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [selection, setSelection] = useState<Selection>(null)
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState('')
  const [checkout, setCheckout] = useState(false)
  const [customer, setCustomer] = useState({ name: '', phone: '', method: 'delivery', address: '', details: '' })
  const [error, setError] = useState('')
  const [handoffStarted, setHandoffStarted] = useState(false)

  useEffect(() => {
    try { setItems(parseCart(window.localStorage.getItem(STORAGE_KEY))) } catch { setItems([]) }
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch { /* Storage may be unavailable in restricted browsers. */ }
  }, [items, ready])
  useEffect(() => {
    if (!cartOpen && !selection) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCartOpen(false)
        setSelection(null)
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [cartOpen, selection])

  const addSelection = useCallback((value: NonNullable<Selection>) => {
    setSelection(value); setQuantity(1); setNote(''); setError('')
  }, [])
  const completeAdd = () => {
    if (!selection) return
    const safeQuantity = Math.max(1, Math.min(MAX_QUANTITY, quantity))
    const safeNote = note.trim().slice(0, 180)
    const unitPrice = selection.price + (selection.combo ? 50 : 0)
    const key = `${selection.product.name}|${selection.option}|${selection.combo}|${safeNote}`
    setItems((current) => {
      const found = current.find((item) => item.key === key)
      if (found) return current.map((item) => item.key === key ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + safeQuantity) } : item)
      return [...current, { key, name: selection.product.name, image: selection.product.image, option: selection.option, combo: selection.combo, unitPrice, quantity: safeQuantity, note: safeNote }]
    })
    setSelection(null); setCartOpen(true)
  }
  const updateItem = (key: string, change: (item: CartItem) => CartItem | null) => setItems((current) => current.flatMap((item) => {
    if (item.key !== key) return [item]
    const updated = change(item)
    return updated ? [updated] : []
  }))
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const total = useMemo(() => subtotal, [subtotal])

  const submitOrder = () => {
    if (handoffStarted) return
    const phone = customer.phone.replace(/[\s()-]/g, '')
    const validPhone = /^(?:\+20|0020|20|0)?1[0125]\d{8}$/.test(phone)
    if (!customer.name.trim() || !validPhone || (customer.method === 'delivery' && !customer.address.trim())) {
      setError('من فضلك أدخل الاسم ورقم موبايل مصري صحيح' + (customer.method === 'delivery' ? ' والعنوان بالتفصيل.' : '.'))
      return
    }
    if (!items.length) return
    const orderLines = items.map((item, index) => `${index + 1}) ${item.name}${item.option !== 'السعر' ? ` - ${item.option}` : ''}${item.combo ? ' - كومبو' : ''} × ${item.quantity} = ${item.unitPrice * item.quantity} جنيه${item.note ? `\n   ملاحظة: ${item.note}` : ''}`).join('\n')
    const message = [
      'مرحباً دبوس، أود تأكيد تفاصيل طلبي:',
      '',
      orderLines,
      '',
      `الإجمالي قبل رسوم التوصيل: ${total} جنيه`,
      customer.method === 'delivery' ? 'طريقة الاستلام: توصيل (يرجى تأكيد رسوم التوصيل).' : 'طريقة الاستلام: استلام من المطعم',
      `الاسم: ${customer.name.trim()}`,
      `رقم الموبايل: ${customer.phone.trim()}`,
      ...(customer.method === 'delivery' ? [`العنوان: ${customer.address.trim()}`, ...(customer.details.trim() ? [`تفاصيل إضافية: ${customer.details.trim()}`] : [])] : []),
      'طريقة الدفع: نقداً',
      '',
      'سأرسل هذه الرسالة لتأكيد الطلب، والطلب لا يُعتمد إلا بعد تأكيد المطعم.'
    ].join('\n')
    setHandoffStarted(true)
    window.open(`https://wa.me/201103034007?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return <OrderContext.Provider value={{ items, openCart: () => { setCartOpen(true); setCheckout(false) }, addSelection }}>
    {children}
    {selection && <div className="order-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelection(null) }}><section className="order-panel order-customizer" role="dialog" aria-modal="true" aria-labelledby="customizer-title"><div className="order-panel-head"><div><span className="order-kicker">اختار تفاصيل طلبك</span><h2 id="customizer-title">{selection.product.name}</h2></div><button className="order-icon-button" aria-label="إغلاق" onClick={() => setSelection(null)}><X /></button></div><p className="order-product-description">{selection.product.description}</p><div className="order-selected"><span>{selection.option}{selection.combo ? ' · كومبو' : ''}</span><strong>{selection.price + (selection.combo ? 50 : 0)} جنيه</strong></div><label className="order-field">الكمية<input type="number" min={1} max={MAX_QUANTITY} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(MAX_QUANTITY, Number(event.target.value) || 1)))} /></label>{selection.product.combo && <label className="order-check"><input type="checkbox" checked={selection.combo} onChange={(event) => setSelection({ ...selection, combo: event.target.checked })} /><span>إضافة كومبو بطاطس ومشروب بـ ٥٠ جنيه</span></label>}<label className="order-field">ملاحظات على الصنف <textarea maxLength={180} placeholder="أي تفاصيل تحب المطعم يعرفها؟" value={note} onChange={(event) => setNote(event.target.value)} /></label><button className="button order-primary" onClick={completeAdd}>أضف إلى السلة · {(selection.price + (selection.combo ? 50 : 0)) * quantity} جنيه</button></section></div>}
    {cartOpen && <div className="order-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false) }}><aside className="order-panel order-cart" role="dialog" aria-modal="true" aria-labelledby="cart-title"><div className="order-panel-head"><div><span className="order-kicker">طلبك من دبوس</span><h2 id="cart-title">{checkout ? 'بيانات الطلب' : 'سلة المشتريات'}</h2></div><button className="order-icon-button" aria-label="إغلاق السلة" onClick={() => setCartOpen(false)}><X /></button></div>
      {checkout ? <>
        <button className="order-back" onClick={() => { setCheckout(false); setError(''); setHandoffStarted(false) }}>→ الرجوع للسلة</button>
        <div className="order-summary">{items.map((item) => <div className="order-summary-row" key={item.key}><span>{item.name} {item.option !== 'السعر' ? `(${item.option})` : ''} × {item.quantity}</span><strong>{item.unitPrice * item.quantity} ج</strong></div>)}<div className="order-summary-total"><span>الإجمالي قبل رسوم التوصيل</span><strong>{total} جنيه</strong></div></div>
        <p className="order-fee-note">رسوم التوصيل غير محددة؛ سيؤكدها المطعم عبر واتساب.</p>
        <div className="order-checkout-fields"><label className="order-field">الاسم الكامل<input autoComplete="name" value={customer.name} onChange={(event) => { setCustomer({ ...customer, name: event.target.value }); setError('') }} placeholder="اكتب اسمك" /></label><label className="order-field">رقم الموبايل المصري<input type="tel" inputMode="tel" autoComplete="tel" value={customer.phone} onChange={(event) => { setCustomer({ ...customer, phone: event.target.value }); setError('') }} placeholder="01xxxxxxxxx" /></label><div className="order-methods" role="group" aria-label="طريقة الاستلام"><button className={customer.method === 'delivery' ? 'order-method active' : 'order-method'} aria-pressed={customer.method === 'delivery'} onClick={() => setCustomer({ ...customer, method: 'delivery' })}>توصيل</button><button className={customer.method === 'pickup' ? 'order-method active' : 'order-method'} aria-pressed={customer.method === 'pickup'} onClick={() => setCustomer({ ...customer, method: 'pickup' })}>استلام من المطعم</button></div>{customer.method === 'delivery' && <><label className="order-field">عنوان التوصيل<input autoComplete="street-address" value={customer.address} onChange={(event) => { setCustomer({ ...customer, address: event.target.value }); setError('') }} placeholder="المنطقة، الشارع، رقم المبنى" /></label><label className="order-field">علامة مميزة أو تفاصيل إضافية <span className="order-optional">(اختياري)</span><textarea value={customer.details} onChange={(event) => setCustomer({ ...customer, details: event.target.value })} /></label></>}<div className="order-cash">طريقة الدفع: نقداً عند الاستلام</div>{error && <p className="order-error" role="alert">{error}</p>}<button className="button order-primary" disabled={handoffStarted} onClick={submitOrder}>{handoffStarted ? 'تم فتح واتساب — أرسل الرسالة لتأكيد طلبك' : 'متابعة الطلب عبر واتساب'}</button><p className="order-disclaimer">لن يتم إرسال الطلب تلقائياً. راجع الرسالة وأرسلها بنفسك، ثم انتظر تأكيد المطعم.</p></div>
      </> : <>
        <div className="order-cart-scroll">{items.length ? items.map((item) => <article className="order-cart-item" key={item.key}><img src={item.image} alt="" /><div className="order-cart-item-main"><div className="order-cart-item-title"><div><strong>{item.name}</strong><span>{item.option !== 'السعر' ? item.option : ''}{item.combo ? ' · كومبو' : ''}</span></div><button className="order-remove" aria-label={`حذف ${item.name}`} onClick={() => updateItem(item.key, () => null)}><Trash2 /></button></div><label className="order-note-edit">ملاحظة<input value={item.note} maxLength={180} placeholder="بدون ملاحظة" onChange={(event) => { const newNote = event.target.value.slice(0, 180); updateItem(item.key, (current) => ({ ...current, note: newNote, key: `${current.name}|${current.option}|${current.combo}|${newNote}` })) }} /></label><div className="order-cart-item-bottom"><div className="order-qty"><button aria-label="تقليل الكمية" onClick={() => updateItem(item.key, (current) => current.quantity > 1 ? { ...current, quantity: current.quantity - 1 } : null)}><Minus /></button><span>{item.quantity}</span><button aria-label="زيادة الكمية" onClick={() => updateItem(item.key, (current) => ({ ...current, quantity: Math.min(MAX_QUANTITY, current.quantity + 1) }))}><Plus /></button></div><strong>{item.unitPrice * item.quantity} جنيه</strong></div></div></article>) : <div className="order-empty"><ShoppingBag /><strong>السلة لسه فاضية</strong><span>اختار أكلك المفضل من المنيو وابدأ طلبك.</span><button className="button button-outline" onClick={() => setCartOpen(false)}>العودة للمنيو</button></div>}</div>
        {items.length > 0 && <div className="order-cart-footer"><div className="order-summary-total"><span>الإجمالي قبل رسوم التوصيل</span><strong>{total} جنيه</strong></div><p className="order-fee-note">رسوم التوصيل يؤكدها المطعم.</p><button className="button order-primary" onClick={() => { setCheckout(true); setError(''); setHandoffStarted(false) }}>إتمام الطلب <span>({totalQuantity} صنف)</span></button></div>}
      </>}
    </aside></div>}
  </OrderContext.Provider>
}

export function useOrderCart() {
  const context = useContext(OrderContext)
  if (!context) throw new Error('useOrderCart must be used inside OrderProvider')
  return context
}

export function CartButton() {
  const { items, openCart } = useOrderCart()
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  return <button className="button button-small order-cart-trigger" onClick={openCart} aria-label={`فتح السلة، ${count} صنف`}><ShoppingBag size={17} /> السلة{count > 0 && <span className="order-count">{count}</span>}</button>
}

export function AddProductButton({ product, option, price }: { product: MenuProduct; option: string; price: number }) {
  const { addSelection } = useOrderCart()
  return <button className="price-option order-add-option" onClick={() => addSelection({ product, option, price, combo: false })}><span>{option}</span><strong>{price} <small>ج</small></strong><span className="price-order-label">أضف</span></button>
}
