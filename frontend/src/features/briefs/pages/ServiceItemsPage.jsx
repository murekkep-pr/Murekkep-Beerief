import { useState, useEffect } from 'react';
import { Package, Plus, Search, Edit2, Trash2, Download, Upload, Loader2, X, AlertTriangle } from 'lucide-react';
import { serviceItemsApi } from '../api/serviceItemsApi';
import { toast } from 'react-toastify';

export default function ServiceItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    standardDuration: 1.0,
    point: 1.0,
    price: 0,
    isActive: true
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const data = await serviceItemsApi.getAll(false); // Tümünü getir
      setItems(data);
    } catch (error) {
      toast.error('Hizmet listesi yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await serviceItemsApi.exportExcel();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'HizmetListesi.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Dışa aktarma başarısız.');
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading('İçe aktarılıyor...');
    try {
      await serviceItemsApi.importExcel(file);
      toast.update(toastId, { render: 'İçe aktarma başarılı.', type: 'success', isLoading: false, autoClose: 3000 });
      fetchItems();
    } catch (error) {
      toast.update(toastId, { render: 'İçe aktarma başarısız.', type: 'error', isLoading: false, autoClose: 3000 });
    }
  };

  const openAddModal = () => {
    setFormData({ code: '', name: '', standardDuration: 1.0, point: 1.0, price: 0, isActive: true });
    setSelectedItem(null);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setFormData({
      code: item.code,
      name: item.name,
      standardDuration: item.standardDuration,
      point: item.point,
      price: item.price,
      isActive: item.isActive
    });
    setSelectedItem(item);
    setShowModal(true);
  };

  const openDeleteModal = (item) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.code || !formData.name) return;
    
    setSaving(true);
    try {
      const payload = {
        code: formData.code,
        name: formData.name,
        standardDuration: parseFloat(formData.standardDuration),
        point: parseFloat(formData.point),
        price: parseFloat(formData.price),
        isActive: formData.isActive
      };

      if (selectedItem) {
        await serviceItemsApi.update(selectedItem.id, payload);
        toast.success('Hizmet güncellendi.');
      } else {
        await serviceItemsApi.create(payload);
        toast.success('Hizmet eklendi.');
      }
      setShowModal(false);
      fetchItems();
    } catch (error) {
      toast.error('Kayıt başarısız oldu.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    setSaving(true);
    try {
      await serviceItemsApi.delete(selectedItem.id);
      toast.success('Hizmet silindi.');
      setShowDeleteModal(false);
      fetchItems();
    } catch (error) {
      toast.error('Silme işlemi başarısız oldu.');
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Hizmet Kataloğu</h2>
          <p className="text-sm text-gray-500 mt-1">Sistemdeki tüm hizmet/stok kalemlerini yönetin.</p>
        </div>
        <div className="flex gap-2">
          <label className="cursor-pointer flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
            <Upload size={18} />
            <span>İçe Aktar</span>
            <input type="file" className="hidden" accept=".xlsx" onChange={handleImport} />
          </label>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition"
          >
            <Download size={18} />
            Dışa Aktar
          </button>
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-brand-dark text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition shadow-sm"
          >
            <Plus size={18} />
            Yeni Hizmet
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-lightBlue focus:border-brand-lightBlue"
            placeholder="Hizmet kodu veya adı ara..."
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="animate-spin text-brand-lightBlue" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                  <th className="px-6 py-4 font-semibold">Kod</th>
                  <th className="px-6 py-4 font-semibold">Hizmet Adı</th>
                  <th className="px-6 py-4 font-semibold">Standart Süre (Saat)</th>
                  <th className="px-6 py-4 font-semibold">Puan</th>
                  <th className="px-6 py-4 font-semibold">Fiyat</th>
                  <th className="px-6 py-4 font-semibold">Durum</th>
                  <th className="px-6 py-4 font-semibold text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition group">
                    <td className="px-6 py-4 font-mono font-medium text-brand-dark">{item.code}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{item.name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.standardDuration} s</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-purple-50 text-purple-700 rounded-md text-xs font-bold font-mono">
                        {item.point} PT
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-semibold">
                      {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(item.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase transition ${
                        item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {item.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEditModal(item)} className="p-1.5 text-gray-400 hover:text-brand-lightBlue transition">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => openDeleteModal(item)} className="p-1.5 text-gray-400 hover:text-red-500 transition">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-400 italic">Kayıt bulunamadı.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ek/Düzenle Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-800">
                {selectedItem ? 'Hizmet Düzenle' : 'Yeni Hizmet Ekle'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Hizmet Kodu *</label>
                  <input required type="text" name="code" value={formData.code} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-lightBlue/50" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Hizmet Adı *</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-lightBlue/50" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Standart Süre (Saat)</label>
                  <input required type="number" step="0.1" name="standardDuration" value={formData.standardDuration} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-lightBlue/50" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Puan (Revizyon için)</label>
                  <input required type="number" step="0.1" name="point" value={formData.point} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-lightBlue/50" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Fiyat (TL)</label>
                  <input required type="number" step="0.01" name="price" value={formData.price} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-lightBlue/50" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Durum</label>
                  <div className="flex items-center gap-4 py-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="isActive" checked={formData.isActive === true} onChange={() => setFormData(p => ({...p, isActive: true}))} className="text-brand-lightBlue focus:ring-brand-lightBlue" />
                      <span className="text-sm text-gray-700">Aktif</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="isActive" checked={formData.isActive === false} onChange={() => setFormData(p => ({...p, isActive: false}))} className="text-red-500 focus:ring-red-500" />
                      <span className="text-sm text-gray-700">Pasif</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg text-sm transition">İptal</button>
                <button type="submit" disabled={saving} className="px-6 py-2.5 bg-brand-lightBlue hover:bg-blue-500 text-white font-medium rounded-lg text-sm transition disabled:opacity-70 flex items-center gap-2">
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Silme Onay Modalı */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="p-6 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-4">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Emin misiniz?</h3>
              <p className="text-gray-500 text-sm">
                <strong className="text-gray-700">{selectedItem?.name}</strong> adlı hizmeti silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
              </p>
            </div>
            <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg text-sm transition"
              >
                İptal
              </button>
              <button 
                onClick={handleDelete}
                disabled={saving}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg text-sm transition disabled:opacity-70 flex items-center gap-2"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
