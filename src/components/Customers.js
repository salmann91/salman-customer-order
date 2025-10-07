import React, { useState, useEffect } from "react";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = () => {
    setLoading(true);
    const storedCustomers = JSON.parse(localStorage.getItem('customers') || '[]');
    setCustomers(storedCustomers);
    setLoading(false);
  };

  const saveCustomers = (updatedCustomers) => {
    localStorage.setItem('customers', JSON.stringify(updatedCustomers));
    setCustomers(updatedCustomers);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone) {
      alert("Please fill in required fields");
      return;
    }

    setSubmitting(true);
    
    const updatedCustomers = [...customers];
    
    if (editingId) {
      // Update existing customer
      const index = updatedCustomers.findIndex(c => c.id === editingId);
      if (index !== -1) {
        updatedCustomers[index] = { ...form, id: editingId };
      }
      setEditingId(null);
    } else {
      // Add new customer
      const newCustomer = {
        ...form,
        id: Date.now().toString() // Simple ID generation
      };
      updatedCustomers.push(newCustomer);
    }
    
    saveCustomers(updatedCustomers);
    setForm({ name: "", email: "", phone: "", address: "" });
    setSubmitting(false);
  };

  const handleEdit = (customer) => {
    setForm(customer);
    setEditingId(customer.id);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      const updatedCustomers = customers.filter(c => c.id !== id);
      saveCustomers(updatedCustomers);
    }
  };

  const handleCancel = () => {
    setForm({ name: "", email: "", phone: "", address: "" });
    setEditingId(null);
  };

  return (
    <div>
      <h2>👥 Customer Management</h2>
      
      <div className="card">
        <h3>{editingId ? "Edit Customer" : "Add New Customer"}</h3>
        <form onSubmit={handleSubmit} className="form">
          <input 
            placeholder="Name *" 
            value={form.name} 
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input 
            type="email"
            placeholder="Email *" 
            value={form.email} 
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <input 
            placeholder="Phone *" 
            value={form.phone} 
            onChange={e => setForm({ ...form, phone: e.target.value })}
            required
          />
          <input 
            placeholder="Address" 
            value={form.address} 
            onChange={e => setForm({ ...form, address: e.target.value })}
          />
          <div>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Saving..." : (editingId ? "Update Customer" : "Add Customer")}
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
        <h3>Customer List ({customers.length})</h3>
        {loading ? (
          <p>Loading customers...</p>
        ) : customers.length === 0 ? (
          <p>No customers found. Add your first customer above!</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.address || "N/A"}</td>
                  <td>
                    <button 
                      onClick={() => handleEdit(customer)}
                      className="btn btn-success"
                      style={{marginRight: '10px', padding: '0.5rem 1rem'}}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(customer.id)}
                      className="btn btn-danger"
                      style={{padding: '0.5rem 1rem'}}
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
