import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { listCustomers } from "../api/customers.js"
import { createOrder } from "../api/orders.js"
import { listProducts } from "../api/products.js"
import { formatMoney } from "../format.js"

function OrderFields( {customers, products, truncated}){
    
    const navigate = useNavigate()

    const [customerId, setCustomerId] = useState('')
    const [notes, setNotes] = useState('')
    const [lines, setLines] = useState([])
    const [pickProductId, setPickProductId] = useState('')
    const [pickQuantity, setPickQuantity] = useState('1')
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

    const rows = lines.map((line) => {
        const product = productById.get(line.productId)
        const unitCents = Math.round(product.priceAmount * 100)

        return {
            ...line,
            product,
            lineCents: unitCents * line.quantity,
            overStock: line.quantity > product.quantityInStock
        }
    })

    const currencies = new Set(rows.map((row) => row.product.priceCurrency))
    const mixedCurrency = currencies.size > 1
    const currency = rows[0]?.product.priceCurrency
    const totalCents = rows.reduce((sum, row) => sum + row.lineCents, 0)
    const hasProblem = rows.some((row) => row.overStock || row.quantity < 1)
    const canSubmit = Boolean(customerId) && rows.length > 0 && !hasProblem && !mixedCurrency && !submitting

    function addLine(){
        const quantity = Number(pickQuantity)
        if(!pickQuantity || !Number.isInteger(quantity) || quantity < 1) return 

        setLines((current) => {
            const existing = current.find((line) => line.productId === pickProductId)

            if(existing){
                return current.map((line) => 
                    line.productId === pickProductId ? {...line, quantity: line.quantity + quantity } 
                : line,
            )}
            return [...current, { productId: pickProductId, quantity}]
        })

        setPickProductId('')
        setPickQuantity('1')

    }
  function changeQuantity(productId, value) {
    const quantity = Math.max(0, Math.floor(Number(value) || 0))
    setLines((current) =>
      current.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
    )
  }

    function removeLine(productId){
        setLines((current) => current.filter((line) => line.productId !== productId))
    }

    async function handleSubmit(event){
        event.preventDefault()
        if(!canSubmit) return

        setError('')
        setSubmitting(true)

        try{
            const result = await createOrder({
                customerId,
                notes: notes.trim() || null,
                items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity}))
            })
            navigate(`/orders/${result.id}`)
        }catch(err){
            setError(err.message)
            setSubmitting(false)
        }
    }

    return (
        <section>
             <p><Link to="/orders">&larr; All orders</Link></p>
            <form className="order-form" onSubmit={handleSubmit}>
                <label className="field">
                    Customer
                    <select value={customerId} onChange={(e)=> setCustomerId(e.target.value)} required>
                        <option value="" disabled>Select a customer</option>
                        {customers.map((customer) => (
                            <option key={customer.id} value={customer.id}>{customer.name}</option>
                        ))}
                    </select>
                </label>

                <div className="picker">
                    <select value={pickProductId} onChange={(e) => setPickProductId(e.target.value)}>
                        <option value="">Select a product to add</option>
                        {products.map((product) => (
                            <option key={product.id} value={product.id} disabled={product.quantityInStock === 0}>
                                {product.name} ({product.sku}) - {formatMoney(product.priceAmount, product.priceCurrency)} - {product.quantityInStock} in stock
                            </option>
                        ))}
                    </select>

                    <input type="number" min="1" step="1"
                    value={pickQuantity} onChange={(e) => 
                    setPickQuantity(e.target.value)} aria-label="Quantity"/>

                    <button type="button" onClick={addLine} disabled={!pickProductId}>Add</button>
                </div>
                {truncated && (
                    <p className="hint">Only the first 100 customers and products are listed.</p>
                )}

                {rows.length === 0 ? (
                    <p className="hint">No items yet. Add at least one product.</p>
                    ):(
                    <table className="table">
                        <thead>
                        <tr>
                            <th>Product</th>
                            <th className="num">Unit price</th>
                            <th className="num">Quantity</th>
                            <th className="num">Line total</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                            {rows.map((row)=> (
                                <tr key={row.productId}>
                                    <td>
                                        {row.product.name}
                                        <br/>
                                        <span className="hint">{row.product.sku} - {row.product.quantityInStock} in stock</span>
                                        {row.overStock && (
                                            <div className="warn-text">Only {row.product.quantityInStock} in stock.</div>
                                        )}
                                        {row.quantity < 1 && (
                                            <div className="warn-text">Enter a quantity of at least 1.</div>
                                        )}
                                    </td>
                                    <td className="num">
                                        {formatMoney(row.product.priceAmount, row.product.priceCurrency)}
                                    </td>
                                    <td className="num">
                                        <input type="number" min="1" step="1" value={row.quantity}
                                        className="qty"
                                        onChange={(e) => changeQuantity(row.productId, e.target.value)}    
                                        aria-label={`Quantity of ${row.product.name}`}
                                        />
                                    </td>
                                    <td className="num">
                                        {formatMoney(row.lineCents / 100, row.product.priceCurrency)}
                                    </td>
                                    <td>
                                        <button type="button" className="link" onClick={() => removeLine(row.productId)}>
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            <tr className="total-row">
                                <td colspan={3} className="num">Order total</td>
                                <td className="num">{mixedCurrency ? '-' : formatMoney(totalCents / 100, currency)}</td>
                                <td></td>
                            </tr>
                        </tbody>
                    </table>
                    )}
                    {mixedCurrency && (
                        <p className="alert error" role="alert">
                            These products use different currencies. An order can use only one currency.
                        </p>
                    )}
                    <label className="field">
                        Notes (optional)
                        <textarea rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
                    </label>

                    {error && <p className="alert error" role="alert">{error}</p>}

                    <div className="form-actions">
                        <button type="submit" disabled={!canSubmit}>
                            {submitting ? 'Placing order...' : 'Place order'}
                        </button>
                        <Link to="/orders">Cancel</Link>
                    </div>
            </form>
        </section>
    )
}

export default function OrderForm(){
    const [ data , setData ] = useState(null)
    const [ loadError, setLoadError ] = useState('')

    useEffect(() => {
        let ignore = false

        Promise.all([
            listCustomers({ search: '' , isActive: 'true', page: 1, pageSize: 100}),
            listProducts({ search: '', categoryId: '', page: 1, pageSize: 100})
        ])
        .then(([customerPage, productPage]) => {
            if(ignore) return

            setData({
                customers: customerPage.items,
                products: productPage.items.filter((product) => product.isActive),
                truncated: customerPage.totalCount > 100 || productPage.totalCount > 100
            })
        })
        .catch((err) => {
            if(!ignore) setLoadError(err.message)
        })
        return () => {
            ignore = true
        }
    }, [])

    if(loadError){
        return(
            <section>
                <p className="alert error" alert="error">{loadError}</p>
                <Link to="/orders">Back to orders</Link>
            </section>
        )
    }
    if(!data) return <p>Loading...</p>

    return(
        <OrderFields customers = {data.customers} products={data.products} truncated={data.truncated}/>
    )
}