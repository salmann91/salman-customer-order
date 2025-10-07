import React, { useState, useEffect } from "react";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ customerId: "", product: "", quantity: 1, price: 0, status: "Pending" });
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadData = () => {
      setLoading(true);
      fetchOrders();
      fetchCustomers();
      setLoading(false);
    };
    loadData();
  }, []);

  const fetchOrders = () => {
    const storedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    setOrders(storedOrders);
  };

  const fetchCustomers = () => {
    const storedCustomers = JSON.parse(localStorage.getItem('customers') || '[]');
    setCustomers(storedCustomers);
  };

  const saveOrders = (updatedOrders) => {
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customerId || !form.product || !form.quantity || !form.price) {
      alert("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    
    const customer = customers.find(c => c.id === form.customerId);
    const updatedOrders = [...orders];
    
    if (editingId) {
      // Update existing order
      const index = updatedOrders.findIndex(o => o.id === editingId);
      if (index !== -1) {
        updatedOrders[index] = { 
          ...form, 
          id: editingId,
          customerName: customer?.name || "Unknown",
          orderDate: updatedOrders[index].orderDate // Keep original date
        };
      }
      setEditingId(null);
    } else {
      // Add new order
      const newOrder = {
        ...form,
        id: Date.now().toString(), // Simple ID generation
        customerName: customer?.name || "Unknown",
        orderDate: new Date().toISOString()
      };
      updatedOrders.push(newOrder);
    }
    
    saveOrders(updatedOrders);
    setForm({ customerId: "", product: "", quantity: 1, price: 0, status: "Pending" });
    setSubmitting(false);
  };

  const handleEdit = (order) => {
    setForm({
      customerId: order.customerId,
      product: order.product,
      quantity: order.quantity,
      price: order.price,
      status: order.status
    });
    setEditingId(order.id);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this order?")) {
      const updatedOrders = orders.filter(o => o.id !== id);
      saveOrders(updatedOrders);
    }
  };

  const handleStatusUpdate = (orderId, newStatus) => {
    const updatedOrders = orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    saveOrders(updatedOrders);
  };

  const handleCancel = () => {
    setForm({ customerId: "", product: "", quantity: 1, price: 0, status: "Pending" });
    setEditingId(null);
  };

  const filteredOrders = orders.filter(order => {
    if (filter === "all") return true;
    return order.status.toLowerCase() === filter;
  });

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.price * order.quantity), 0);

  return (
    <div>
      <h2>📦 Order Management</h2>
      
      <div className="card">
        <h3>{editingId ? "Edit Order" : "Create New Order"}</h3>
        <form onSubmit={handleSubmit} className="form">
          <select 
            value={form.customerId} 
            onChange={e => setForm({ ...form, customerId: e.target.value })}
            required
          >
            <option value="">Select Customer *</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.name} ({customer.email})
              </option>
            ))}
          </select>
          <input 
            placeholder="Product Name *" 
            value={form.product} 
            onChange={e => setForm({ ...form, product: e.target.value })}
            required
          />
          <input 
            type="number" 
            placeholder="Quantity *" 
            value={form.quantity} 
            onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) })}
            min="1"
            required
          />
          <input 
            type="number" 
            placeholder="Price (₹) *" 
            value={form.price} 
            onChange={e => setForm({ ...form, price: parseFloat(e.target.value) })}
            min="0"
            step="0.01"
            required
          />
          <select 
            value={form.status} 
            onChange={e => setForm({ ...form, status: e.target.value })}
          >
            <option value="Pending">Pending</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
          </select>
          <div>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Saving..." : (editingId ? "Update Order" : "Create Order")}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="btn" style={{marginLeft: '10px', background: '#6c757d'}}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
          <h3>Orders List ({filteredOrders.length}) - Total: ₹{totalRevenue.toLocaleString()}</h3>
          <div>
            <label>Filter: </label>
            <select value={filter} onChange={e => setFilter(e.target.value)} style={{marginLeft: '0.5rem'}}>
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>
        
        {loading ? (
          <p>Loading orders...</p>
        ) : filteredOrders.length === 0 ? (
          <p>No orders found. Create your first order above!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
                <th>Status</th>
                <th>Order Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td>{order.customerName || "Unknown"}</td>
                  <td>{order.product}</td>
                  <td>{order.quantity}</td>
                  <td>₹{order.price.toLocaleString()}</td>
                  <td>₹{(order.price * order.quantity).toLocaleString()}</td>
                  <td>
                    <select 
                      value={order.status} 
                      onChange={e => handleStatusUpdate(order.id, e.target.value)}
                      className={`status ${order.status.toLowerCase()}`}
                      style={{border: 'none', background: 'transparent'}}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                  <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                  <td>
                    <button 
                      onClick={() => handleEdit(order)}
                      className="btn btn-success"
                      style={{marginRight: '5px', padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(order.id)}
                      className="btn btn-danger"
                      style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
