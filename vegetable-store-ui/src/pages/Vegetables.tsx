import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import type { Vegetable } from "../types/Vegetable";

type Category = {
  id: number;
  name: string;
};

const PAGE_SIZE = 5;

export default function Vegetables() {
  const [vegetables, setVegetables] = useState<Vegetable[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & pagination
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modal & form
  const [showModal, setShowModal] = useState(false);
  const [editingVeg, setEditingVeg] = useState<Vegetable | null>(null);

  const [form, setForm] = useState({
    name: "",
    pricePerKg: "",
    stockKg: "",
    categoryId: "",
  });

  // ========================
  // INITIAL LOAD
  // ========================
  useEffect(() => {
    Promise.all([
      api.get<Vegetable[]>("/vegetables"),
      api.get<Category[]>("/categories"),
    ])
      .then(([vegRes, catRes]) => {
        setVegetables(vegRes.data);
        setCategories(catRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  // ========================
  // SEARCH & PAGINATION
  // ========================
  const filtered = useMemo(() => {
    return vegetables.filter(v =>
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.category?.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [vegetables, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  useEffect(() => setPage(1), [search]);

  // ========================
  // HANDLERS
  // ========================
  const openAdd = () => {
    setEditingVeg(null);
    setForm({ name: "", pricePerKg: "", stockKg: "", categoryId: "" });
    setShowModal(true);
  };

  const openEdit = (v: Vegetable) => {
    setEditingVeg(v);
    setForm({
      name: v.name,
      pricePerKg: String(v.pricePerKg),
      stockKg: String(v.stockKg),
      categoryId: String(v.categoryId),
    });
    setShowModal(true);
  };

  const saveVegetable = async () => {
    if (!form.name || !form.pricePerKg || !form.stockKg || !form.categoryId) {
      alert("All fields are required");
      return;
    }

    const payload = {
      name: form.name,
      pricePerKg: Number(form.pricePerKg),
      stockKg: Number(form.stockKg),
      categoryId: Number(form.categoryId),
    };

    if (editingVeg) {
      await api.put(`/vegetables/${editingVeg.id}`, payload);
    } else {
      await api.post("/vegetables", payload);
    }

    const res = await api.get<Vegetable[]>("/vegetables");
    setVegetables(res.data);
    setShowModal(false);
  };

  const deleteVegetable = async (id: number) => {
    if (!confirm("Delete this vegetable?")) return;

    await api.delete(`/vegetables/${id}`);
    setVegetables(prev => prev.filter(v => v.id !== id));
  };

  // ========================
  // UI
  // ========================
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto p-8">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-green-700">🥦 Vegetable Store</h1>
          <p className="text-gray-600">Manage vegetables inventory</p>
        </div>

        {/* Search + Add */}
        <div className="flex justify-between items-center mb-4">
          <input
            placeholder="Search by name or category..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border rounded-lg px-4 py-2 w-80"
          />

          <button
            onClick={openAdd}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            ➕ Add Vegetable
          </button>
        </div>

        {/* Loading */}
        {loading && <p className="text-center py-10">Loading...</p>}

        {/* Table */}
        {!loading && (
          <>
            <div className="bg-white shadow rounded overflow-hidden">
              <table className="w-full">
                <thead className="bg-green-600 text-white">
                  <tr>
                    <th className="p-3 text-left">Name</th>
                    <th className="p-3 text-center">Price</th>
                    <th className="p-3 text-center">Stock</th>
                    <th className="p-3 text-center">Category</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginated.map(v => (
                    <tr key={v.id} className="border-t hover:bg-green-50">
                      <td className="p-3">{v.name}</td>
                      <td className="p-3 text-center">₹{v.pricePerKg}</td>
                      <td className="p-3 text-center">{v.stockKg}</td>
                      <td className="p-3 text-center">{v.category?.name}</td>
                      <td className="p-3 text-center space-x-2">
                        <button
                          onClick={() => openEdit(v)}
                          className="px-2 py-1 bg-blue-500 text-white rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteVegetable(v.id)}
                          className="px-2 py-1 bg-red-500 text-white rounded"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-center gap-2 mt-6">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={page === p ? "font-bold" : ""}
                >
                  {p}
                </button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
                Next
              </button>
            </div>
          </>
        )}

        {/* MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
            <div className="bg-white p-6 rounded w-96">
              <h2 className="text-xl font-bold mb-4">
                {editingVeg ? "Edit Vegetable" : "Add Vegetable"}
              </h2>

              <input
                className="border p-2 w-full mb-2"
                placeholder="Name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />

              <input
                type="number"
                className="border p-2 w-full mb-2"
                placeholder="Price per Kg"
                value={form.pricePerKg}
                onChange={e => setForm({ ...form, pricePerKg: e.target.value })}
              />

              <input
                type="number"
                className="border p-2 w-full mb-2"
                placeholder="Stock Kg"
                value={form.stockKg}
                onChange={e => setForm({ ...form, stockKg: e.target.value })}
              />

              <select
                className="border p-2 w-full mb-4"
                value={form.categoryId}
                onChange={e => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">Select Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <div className="flex justify-end gap-2">
                <button onClick={() => setShowModal(false)}>Cancel</button>
                <button
                  onClick={saveVegetable}
                  className="bg-green-600 text-white px-4 py-1 rounded"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
