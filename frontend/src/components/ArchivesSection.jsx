import React, { useState, useEffect, useRef } from 'react';
import {
    FolderArchive,
    Plus,
    Pencil,
    Trash2,
    Search,
    Cpu,
    X,
    Save,
    ShieldAlert,
    AlertTriangle,
    Flame,
    Ghost,
    ImagePlus,
    RotateCcw,
    ArchiveRestore,
    ShieldCheck,
    Sparkles,
    MapPin,
} from 'lucide-react';

const API_URL = 'http://localhost:3000/animatronics';
const AI_API_URL = 'http://localhost:3000/ai/parse-animatronic';

const FORM_OPTIONS = ['Bear', 'Rabbit', 'Chicken', 'Fox', 'Things', 'Other'];
const OTHER_FORM_PRESETS = ['Human Robot', 'Frog', 'Pig', 'Hippo', 'Wolf', 'Gator'];

const SERIES_OPTIONS = [
    'FNAF 1',
    'FNAF 2',
    'FNAF 3',
    'FNAF 4',
    'FNAF: Sister Location',
    "Freddy Fazbear's Pizzeria Simulator",
    'FNAF: Help Wanted',
    'FNAF: Security Breach',
];

const compressImageFile = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const maxDim = 480;
                let { width, height } = img;
                if (width > maxDim || height > maxDim) {
                    if (width > height) {
                        height = Math.round((height * maxDim) / width);
                        width = maxDim;
                    } else {
                        width = Math.round((width * maxDim) / height);
                        height = maxDim;
                    }
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

export default function ArchivesSection({ animatronics, onRefresh, isLoading, token }) {
    const fileInputRef = useRef(null);
    const aiFileInputRef = useRef(null);
    const authHeaders = (withJson = false) => ({
        ...(withJson ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${token || localStorage.getItem('fazbear_token') || ''}`,
    });

    const [activeView, setActiveView] = useState('ACTIVE');
    const [trashItems, setTrashItems] = useState([]);

    // State form tambah data baru
    const [name, setName] = useState('');
    const [formType, setFormType] = useState('');
    const [customForm, setCustomForm] = useState('');
    const [series, setSeries] = useState('');
    const [threatLevel, setThreatLevel] = useState(5);
    const [entityStatus, setEntityStatus] = useState('Possessed'); // 'Possessed' | 'Normal' | 'Pasif'
    const [behaviorNote, setBehaviorNote] = useState('');
    const [location, setLocation] = useState('');
    const [imageUrl, setImageUrl] = useState('');

    // State AI Draft Assistant (Human-in-the-Loop)
    const [aiRawText, setAiRawText] = useState('');
    const [aiImageBase64, setAiImageBase64] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiNotice, setAiNotice] = useState('');

    // State feedback error & loading
    const [apiError, setApiError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Modal edit & hapus
    const [editingItem, setEditingItem] = useState(null);
    const [deletingItem, setDeletingItem] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [filterForm, setFilterForm] = useState('ALL');

    const fetchTrashItems = async () => {
        try {
            const res = await fetch(`${API_URL}/trash/all`, {
                headers: authHeaders(),
            });
            if (res.ok) {
                const data = await res.json();
                setTrashItems(Array.isArray(data) ? data : []);
            }
        } catch {
            // Abaikan error sementara
        }
    };

    useEffect(() => {
        fetchTrashItems();
    }, [animatronics]);

    const handleImageUpload = async (e, isEdit = false) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setApiError('File yang diunggah harus berupa gambar (JPG, PNG, WEBP).');
            return;
        }
        try {
            const compressed = await compressImageFile(file);
            if (isEdit && editingItem) {
                setEditingItem({ ...editingItem, imageUrl: compressed });
            } else {
                setImageUrl(compressed);
            }
        } catch {
            setApiError('Gagal memproses file foto animatronic.');
        }
    };

    // Upload foto khusus untuk input AI (dikompresi agar aman dari batas DTO backend)
    const handleAiImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            setAiImageBase64('');
            return;
        }
        if (!file.type.startsWith('image/')) {
            setApiError('File foto untuk AI harus berupa gambar (JPG, PNG, WEBP).');
            return;
        }
        try {
            const compressed = await compressImageFile(file);
            setAiImageBase64(compressed);
        } catch {
            setApiError('Gagal memproses foto untuk analisis AI.');
        }
    };

    // AI DRAFT AUTO-FILL -> POST /ai/parse-animatronic (TIDAK langsung simpan ke DB)
    const handleAiAutoFill = async () => {
        if (!aiRawText.trim()) {
            setApiError('Masukkan teks laporan shift malam terlebih dahulu.');
            return;
        }

        setApiError('');
        setAiNotice('');
        setIsAiLoading(true);

        try {
            const res = await fetch(AI_API_URL, {
                method: 'POST',
                headers: authHeaders(true),
                body: JSON.stringify({
                    rawText: aiRawText.trim(),
                    ...(aiImageBase64 ? { imageBase64: aiImageBase64 } : {}),
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                const msg = Array.isArray(data.message)
                    ? data.message.join(' | ')
                    : data.message || 'Gagal memproses laporan dengan AI.';
                setApiError(msg);
                return;
            }

            // Human-in-the-Loop: hanya mengisi DRAF form
            setName(data.name || '');
            setFormType(data.form || 'Other');
            setCustomForm(data.customForm || '');
            setSeries(data.seriesGame || 'FNAF 1');
            setThreatLevel(data.threatLevel ?? 5);
            setEntityStatus(data.status || 'Normal');
            setBehaviorNote(data.behaviorNote || '');
            setLocation(data.location || '');

            if (aiImageBase64) {
                setImageUrl(aiImageBase64);
            }

            setAiNotice(
                data.usedFallback
                    ? 'Draf terisi dengan nilai fallback aman. Periksa kembali semua kolom sebelum menekan "Tambah ke Archives".'
                    : 'Draf berhasil diisi oleh AI! Periksa nama, form, threat, status, lokasi, dan catatan sebelum menyimpan.'
            );
        } catch {
            setApiError('Tidak dapat terhubung ke endpoint AI di server Backend (port 3000).');
        } finally {
            setIsAiLoading(false);
        }
    };

    // CREATE -> POST /animatronics
    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const finalForm = formType === 'Other' ? customForm.trim() : formType;
        if (!name.trim() || !finalForm || !series) {
            setApiError('Harap lengkapi Nama, Form/Klasifikasi, dan Series Game.');
            return;
        }

        const finalBehaviorNote = [
            location.trim() ? `[Lokasi: ${location.trim()}]` : '',
            behaviorNote.trim(),
        ]
            .filter(Boolean)
            .join(' ');

        setApiError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: authHeaders(true),
                body: JSON.stringify({
                    name: name.trim(),
                    form: finalForm,
                    seriesGame: series,
                    threatLevel: Number(threatLevel),
                    isPossessed: entityStatus === 'Possessed',
                    status: entityStatus,
                    behaviorNote: finalBehaviorNote || undefined,
                    imageUrl: imageUrl || undefined,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const msg = Array.isArray(data.message)
                    ? data.message.join(' | ')
                    : data.message || 'Gagal menambahkan data ke server.';
                setApiError(msg);
                return;
            }

            setName('');
            setFormType('');
            setCustomForm('');
            setSeries('');
            setThreatLevel(5);
            setEntityStatus('Possessed');
            setBehaviorNote('');
            setLocation('');
            setImageUrl('');
            setAiRawText('');
            setAiImageBase64('');
            setAiNotice('');
            if (fileInputRef.current) fileInputRef.current.value = '';
            if (aiFileInputRef.current) aiFileInputRef.current.value = '';
            await onRefresh();
            await fetchTrashItems();
        } catch {
            setApiError('Tidak dapat terhubung ke server Backend NestJS (port 3000).');
        } finally {
            setIsSubmitting(false);
        }
    };

    // UPDATE -> PATCH /animatronics/:id
    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!editingItem) return;

        const finalForm =
            editingItem.formSelect === 'Other'
                ? editingItem.customForm?.trim()
                : editingItem.formSelect;

        if (!editingItem.name.trim() || !finalForm || !editingItem.series) {
            setApiError('Nama, Form/Klasifikasi, dan Series tidak boleh kosong.');
            return;
        }

        setApiError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_URL}/${editingItem.id}`, {
                method: 'PATCH',
                headers: authHeaders(true),
                body: JSON.stringify({
                    name: editingItem.name.trim(),
                    form: finalForm,
                    seriesGame: editingItem.series,
                    threatLevel: Number(editingItem.threatLevel),
                    isPossessed: editingItem.entityStatus === 'Possessed',
                    status: editingItem.entityStatus,
                    behaviorNote: editingItem.behaviorNote?.trim() || '',
                    imageUrl: editingItem.imageUrl || '',
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const msg = Array.isArray(data.message)
                    ? data.message.join(' | ')
                    : data.message || 'Gagal memperbarui data.';
                setApiError(msg);
                return;
            }

            setEditingItem(null);
            await onRefresh();
        } catch {
            setApiError('Gagal menghubungi server Backend saat update data.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // MOVE TO TRASH -> DELETE /animatronics/:id
    const confirmDelete = async () => {
        if (!deletingItem) return;

        setApiError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_URL}/${deletingItem.id}`, {
                method: 'DELETE',
                headers: authHeaders(),
            });

            if (!response.ok) {
                const data = await response.json();
                setApiError(data.message || 'Gagal memindahkan data ke Trash.');
                return;
            }

            if (editingItem?.id === deletingItem.id) setEditingItem(null);
            setDeletingItem(null);
            await onRefresh();
            await fetchTrashItems();
        } catch {
            setApiError('Gagal menghubungi server Backend saat memindahkan data.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRestoreItem = async (id) => {
        setApiError('');
        try {
            const response = await fetch(`${API_URL}/trash/${id}/restore`, {
                method: 'POST',
                headers: authHeaders(),
            });
            const data = await response.json();
            if (!response.ok) {
                setApiError(data.message || 'Gagal mengembalikan data dari Trash.');
                return;
            }
            await onRefresh();
            await fetchTrashItems();
        } catch {
            setApiError('Gagal terhubung ke server saat mengembalikan data.');
        }
    };

    const handlePermanentDelete = async (id) => {
        setApiError('');
        try {
            const response = await fetch(`${API_URL}/trash/${id}`, {
                method: 'DELETE',
                headers: authHeaders(),
            });
            if (response.ok) {
                await fetchTrashItems();
            }
        } catch {
            setApiError('Gagal menghapus permanen data dari Trash.');
        }
    };

    const handleEmptyTrash = async () => {
        setApiError('');
        try {
            const response = await fetch(`${API_URL}/trash/empty`, {
                method: 'DELETE',
                headers: authHeaders(),
            });
            if (response.ok) {
                await fetchTrashItems();
            }
        } catch {
            setApiError('Gagal mengosongkan Trash.');
        }
    };

    const standardForms = ['Bear', 'Rabbit', 'Chicken', 'Fox', 'Things'];

    const filteredAnimatronics = animatronics.filter((item) => {
        const seriesName = item.series || item.seriesGame || '';
        const matchesSearch =
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            seriesName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.form.toLowerCase().includes(searchQuery.toLowerCase());

        if (filterForm === 'ALL') return matchesSearch;
        if (filterForm === 'Other') {
            return matchesSearch && !standardForms.includes(item.form);
        }
        return matchesSearch && item.form === filterForm;
    });

    const getEntityStatusLabel = (item) => {
        if (item.status) return item.status;
        return item.isPossessed ? 'Possessed' : 'Normal';
    };

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <section className="bg-[#141414] border border-[#2E2E2E] rounded-xl p-6 relative overflow-hidden shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-[#EA580C] uppercase tracking-wider font-semibold mb-1">
                            <FolderArchive className="w-4 h-4" />
                            <span>DATABASE // NESTJS API CONNECTED</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F5F5] font-['Chakra_Petch',sans-serif]">
                            Animatronic Archives
                        </h1>
                        <p className="text-xs sm:text-sm text-[#A3A3A3] mt-1">
                            Kelola catatan entitas animatronik, unggah foto dokumentasi, dan gunakan AI Draft Assistant sebelum menyimpan ke database.
                        </p>
                    </div>

                    <div className="px-4 py-2.5 rounded-lg bg-[#1F1F1F] border border-[#2E2E2E] font-mono text-right">
                        <div className="text-[11px] text-[#A3A3A3]">ACTIVE ARCHIVES</div>
                        <div className="text-xl font-bold text-[#EA580C]">
                            {animatronics.length} <span className="text-xs font-normal text-[#A3A3A3]">RECORDS</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Alert Error */}
            {apiError && (
                <div className="p-4 rounded-xl bg-red-950/50 border border-red-500/80 flex items-center justify-between gap-3 text-xs sm:text-sm font-mono text-red-300">
                    <div className="flex items-center gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                        <span>[BACKEND ERROR] {apiError}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setApiError('')}
                        className="text-red-400 hover:text-white cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Mode Switcher */}
            <div className="flex items-center justify-between gap-3 border-b border-[#2E2E2E] pb-3">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActiveView('ACTIVE')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase font-semibold cursor-pointer transition-colors border ${activeView === 'ACTIVE'
                            ? 'bg-[#EA580C] text-white border-[#EA580C]'
                            : 'bg-[#141414] text-[#A3A3A3] border-[#2E2E2E] hover:text-[#F5F5F5]'
                            }`}
                    >
                        <FolderArchive className="w-3.5 h-3.5" />
                        <span>Active Archives ({animatronics.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveView('TRASH')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase font-semibold cursor-pointer transition-colors border ${activeView === 'TRASH'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-[#141414] text-[#A3A3A3] border-[#2E2E2E] hover:text-[#F5F5F5]'
                            }`}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Trash Bin ({trashItems.length})</span>
                    </button>
                </div>

                {activeView === 'TRASH' && trashItems.length > 0 && (
                    <button
                        type="button"
                        onClick={handleEmptyTrash}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-500/60 text-xs font-mono text-red-300 cursor-pointer transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Kosongkan Trash Permanen</span>
                    </button>
                )}
            </div>

            {activeView === 'ACTIVE' ? (
                <>
                    {/* Form Input (Khusus Create) */}
                    <section className="bg-[#141414] border border-[#2E2E2E] rounded-xl p-6 shadow-lg">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base sm:text-lg font-bold uppercase tracking-wider text-[#F5F5F5] font-['Chakra_Petch',sans-serif] flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
                                Daftarkan Animatronic Baru
                            </h2>
                        </div>

                        {/* AI Draft Assistant (Human-in-the-Loop) */}
                        <div className="mb-5 p-4 rounded-lg bg-[#0A0A0A] border border-[#EA580C]/50 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <label className="inline-flex items-center gap-1.5 text-xs font-mono text-[#FB923C] uppercase font-semibold">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>AI Draft Assistant (Teks + Opsional Foto)</span>
                                </label>
                                <span className="text-[10px] font-mono text-[#A3A3A3] uppercase px-2 py-0.5 rounded bg-[#141414] border border-[#2E2E2E]">
                                    Human-in-the-Loop
                                </span>
                            </div>

                            <textarea
                                rows={3}
                                value={aiRawText}
                                onChange={(e) => setAiRawText(e.target.value)}
                                placeholder='Contoh: "aku baru saja menemukan animatronic beruang, kemungkinan tingkatan nya 5, dia berbahaya, berdiri dengan mata hitam putih dan menyanyikan lagu, ku namain Fazbear, dia berada di main stage dan berdiri di tengah"'
                                className="w-full px-3.5 py-2.5 rounded-lg bg-[#141414] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-xs sm:text-sm text-[#F5F5F5] placeholder-[#525252]"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141414] hover:bg-[#1F1F1F] border border-[#2E2E2E] hover:border-[#EA580C] text-[11px] font-mono text-[#F5F5F5] cursor-pointer transition-colors">
                                        <ImagePlus className="w-3.5 h-3.5 text-[#EA580C]" />
                                        <span>{aiImageBase64 ? 'Ganti Foto AI' : 'Lampirkan Foto (Opsional)'}</span>
                                        <input
                                            ref={aiFileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAiImageUpload}
                                            className="hidden"
                                        />
                                    </label>
                                    {aiImageBase64 && (
                                        <div className="flex items-center gap-1.5">
                                            <img
                                                src={aiImageBase64}
                                                alt="Preview AI"
                                                className="w-8 h-8 rounded object-cover border border-[#EA580C]/60"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAiImageBase64('');
                                                    if (aiFileInputRef.current) aiFileInputRef.current.value = '';
                                                }}
                                                className="text-[#A3A3A3] hover:text-red-400 cursor-pointer"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleAiAutoFill}
                                    disabled={isAiLoading}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EA580C]/20 hover:bg-[#EA580C] border border-[#EA580C] text-[#FB923C] hover:text-white text-xs font-mono font-semibold uppercase cursor-pointer transition-colors disabled:opacity-50"
                                >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>{isAiLoading ? 'Memproses AI...' : 'Isi Draf dengan AI'}</span>
                                </button>
                            </div>

                            <p className="text-[11px] font-mono text-[#737373]">
                                * Hasil AI hanya mengisi draf form di bawah. Data tidak otomatis disimpan ke PostgreSQL sebelum kamu menekan tombol konfirmasi.
                            </p>

                            {aiNotice && (
                                <p className="text-xs font-mono text-emerald-400">{aiNotice}</p>
                            )}
                        </div>

                        <form onSubmit={handleAddSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {/* Nama Animatronic */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Nama Animatronic
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Contoh: Roxanne Wolf, Happy Frog, Glamrock Freddy..."
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] placeholder-[#525252]"
                                />
                            </div>

                            {/* Form / Klasifikasi */}
                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Form / Klasifikasi
                                </label>
                                <select
                                    required
                                    value={formType}
                                    onChange={(e) => setFormType(e.target.value)}
                                    className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm cursor-pointer ${formType === '' ? 'text-[#525252]' : 'text-[#F5F5F5]'
                                        }`}
                                >
                                    <option value="" disabled>
                                        -- Pilih Form --
                                    </option>
                                    {FORM_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt} className="text-[#F5F5F5]">
                                            {opt}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Series Game */}
                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Series Game
                                </label>
                                <select
                                    required
                                    value={series}
                                    onChange={(e) => setSeries(e.target.value)}
                                    className={`w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm cursor-pointer ${series === '' ? 'text-[#525252]' : 'text-[#F5F5F5]'
                                        }`}
                                >
                                    <option value="" disabled>
                                        -- Pilih Series --
                                    </option>
                                    {SERIES_OPTIONS.map((srv) => (
                                        <option key={srv} value={srv} className="text-[#F5F5F5]">
                                            {srv}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Input Manual Form Jika Memilih "Other" */}
                            {formType === 'Other' && (
                                <div className="md:col-span-4 p-4 rounded-lg bg-[#0A0A0A] border border-[#EA580C]/60 space-y-2.5">
                                    <label className="block text-xs font-mono text-[#FB923C] uppercase">
                                        Input Manual Form / Klasifikasi (Other)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Ketik klasifikasi manual (misal: Human Robot, Frog, Pig, Hippo, Wolf, Gator)..."
                                        value={customForm}
                                        onChange={(e) => setCustomForm(e.target.value)}
                                        className="w-full px-3.5 py-2 rounded-lg bg-[#141414] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] placeholder-[#525252]"
                                    />
                                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                        <span className="text-[11px] font-mono text-[#A3A3A3] mr-1">Saran Cepat:</span>
                                        {OTHER_FORM_PRESETS.map((preset) => (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() => setCustomForm(preset)}
                                                className={`px-2.5 py-1 rounded text-[11px] font-mono cursor-pointer border transition-colors ${customForm === preset
                                                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                                                    : 'bg-[#141414] text-[#A3A3A3] border-[#2E2E2E] hover:border-[#EA580C] hover:text-[#F5F5F5]'
                                                    }`}
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Threat Level */}
                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Threat Level (1 - 10)
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    max={10}
                                    required
                                    value={threatLevel}
                                    onChange={(e) => setThreatLevel(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5]"
                                />
                            </div>

                            {/* Status Entitas */}
                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Status Entitas
                                </label>
                                <select
                                    value={entityStatus}
                                    onChange={(e) => setEntityStatus(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] cursor-pointer"
                                >
                                    <option value="Possessed">Possessed (Aktif/Berbahaya)</option>
                                    <option value="Normal">Normal / Non-Possessed</option>
                                    <option value="Pasif">Pasif (Ramah / Non-Agresif)</option>
                                </select>
                            </div>

                            {/* Posisi / Lokasi */}
                            <div className="md:col-span-2">
                                <label className="inline-flex items-center gap-1 text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                                    <span>Posisi / Lokasi Terakhir (Opsional)</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Contoh: Main Stage, berdiri di tengah"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] placeholder-[#525252]"
                                />
                            </div>

                            {/* Catatan Perilaku */}
                            <div className="md:col-span-4">
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Catatan Perilaku (Opsional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="Contoh: Berdiri dengan mata hitam putih dan menyanyikan sebuah lagu..."
                                    value={behaviorNote}
                                    onChange={(e) => setBehaviorNote(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] placeholder-[#525252]"
                                />
                            </div>

                            {/* Upload Foto Animatronic */}
                            <div className="md:col-span-4">
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Foto Entitas Animatronic (Opsional)
                                </label>
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0A0A0A] hover:bg-[#1F1F1F] border border-dashed border-[#2E2E2E] hover:border-[#EA580C] text-xs font-mono text-[#F5F5F5] cursor-pointer transition-colors">
                                        <ImagePlus className="w-4 h-4 text-[#EA580C]" />
                                        <span>{imageUrl ? 'Ganti Foto Entitas' : 'Pilih File Foto (JPG/PNG)'}</span>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleImageUpload(e, false)}
                                            className="hidden"
                                        />
                                    </label>

                                    {imageUrl && (
                                        <div className="flex items-center gap-2.5 bg-[#0A0A0A] px-3 py-1.5 rounded-lg border border-[#2E2E2E]">
                                            <img
                                                src={imageUrl}
                                                alt="Preview"
                                                className="w-10 h-10 rounded object-cover border border-[#EA580C]/50"
                                            />
                                            <span className="text-xs font-mono text-emerald-400">Foto siap diunggah</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImageUrl('');
                                                    if (fileInputRef.current) fileInputRef.current.value = '';
                                                }}
                                                className="text-[#A3A3A3] hover:text-red-400 cursor-pointer"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="md:col-span-4 flex justify-end pt-1">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 text-white font-semibold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-[0_0_15px_rgba(234,88,12,0.3)]"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>{isSubmitting ? 'Menyimpan...' : 'Tambah ke Archives'}</span>
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Search & Filter Bar */}
                    <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="relative flex-1 max-w-md">
                            <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Cari nama, form, atau series..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#141414] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-xs sm:text-sm text-[#F5F5F5]"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            {['ALL', ...FORM_OPTIONS].map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setFilterForm(tab)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase transition-colors cursor-pointer border ${filterForm === tab
                                        ? 'bg-[#EA580C]/20 text-[#FB923C] border-[#EA580C]'
                                        : 'bg-[#141414] text-[#A3A3A3] border-[#2E2E2E] hover:text-[#F5F5F5]'
                                        }`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Character Card Grid */}
                    {isLoading ? (
                        <div className="bg-[#141414] border border-[#2E2E2E] rounded-xl p-10 text-center font-mono text-xs text-[#EA580C]">
                            MENGHUBUNGKAN KE SERVER BACKEND NESTJS...
                        </div>
                    ) : filteredAnimatronics.length === 0 ? (
                        <div className="bg-[#141414] border border-dashed border-[#2E2E2E] rounded-xl p-10 text-center">
                            <ShieldAlert className="w-10 h-10 text-[#A3A3A3] mx-auto mb-2 opacity-60" />
                            <p className="text-sm font-mono text-[#A3A3A3]">
                                BELUM ADA DATA ANIMATRONIC DI ARCHIVES. SILAKAN TAMBAHKAN TERLEBIH DAHULU.
                            </p>
                        </div>
                    ) : (
                        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredAnimatronics.map((item) => {
                                const statusLabel = getEntityStatusLabel(item);
                                return (
                                    <div
                                        key={item.id}
                                        className="bg-[#141414] border border-[#2E2E2E] hover:border-[#EA580C]/70 rounded-xl p-5 flex flex-col justify-between transition-all group shadow-lg"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between text-[11px] font-mono text-[#A3A3A3] mb-3 pb-2 border-b border-[#2E2E2E]">
                                                <span className="text-[#EA580C] font-semibold">ID #{item.id}</span>
                                                <span className="px-2 py-0.5 rounded bg-[#1F1F1F] border border-[#2E2E2E] text-[#F5F5F5]">
                                                    FORM: {item.form.toUpperCase()}
                                                </span>
                                            </div>

                                            {item.imageUrl && (
                                                <div className="mb-3 rounded-lg overflow-hidden border border-[#2E2E2E] bg-[#0A0A0A] aspect-video">
                                                    <img
                                                        src={item.imageUrl}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                            )}

                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-[#1F1F1F] border border-[#2E2E2E] flex items-center justify-center text-[#EA580C] shrink-0">
                                                    <Cpu className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-[#F5F5F5] uppercase tracking-wide font-['Chakra_Petch',sans-serif] group-hover:text-[#FB923C] transition-colors">
                                                        {item.name}
                                                    </h3>
                                                    <p className="text-xs font-mono text-[#A3A3A3] mt-0.5">
                                                        SERIES: <span className="text-[#F5F5F5]">{item.series || item.seriesGame}</span>
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Threat & Status Badges */}
                                            <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-[#2E2E2E]/60 text-[11px] font-mono">
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-950/50 border border-orange-500/40 text-[#FB923C]">
                                                    <Flame className="w-3 h-3" />
                                                    THREAT: {item.threatLevel}/10
                                                </span>

                                                {statusLabel === 'Pasif' ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-sky-950/60 border-sky-500/40 text-sky-400">
                                                        <ShieldCheck className="w-3 h-3" />
                                                        PASIF
                                                    </span>
                                                ) : statusLabel === 'Possessed' ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-red-950/50 border-red-500/40 text-red-400">
                                                        <Ghost className="w-3 h-3" />
                                                        POSSESSED
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-950/50 border-emerald-500/40 text-emerald-400">
                                                        <Ghost className="w-3 h-3" />
                                                        NORMAL
                                                    </span>
                                                )}
                                            </div>

                                            {item.behaviorNote && (
                                                <p className="mt-2.5 text-xs text-[#A3A3A3] italic line-clamp-2">
                                                    "{item.behaviorNote}"
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-[#2E2E2E]/70">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const isStandard = standardForms.includes(item.form);
                                                    setEditingItem({
                                                        ...item,
                                                        series: item.series || item.seriesGame,
                                                        formSelect: isStandard ? item.form : 'Other',
                                                        customForm: isStandard ? '' : item.form,
                                                        entityStatus: getEntityStatusLabel(item),
                                                    });
                                                }}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#2E2E2E] hover:border-[#EA580C] text-xs font-mono text-[#F5F5F5] cursor-pointer transition-colors"
                                            >
                                                <Pencil className="w-3.5 h-3.5 text-[#FB923C]" />
                                                <span>EDIT</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeletingItem(item)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1F1F1F] hover:bg-red-950/50 border border-[#2E2E2E] hover:border-red-500/60 text-xs font-mono text-[#A3A3A3] hover:text-red-400 cursor-pointer transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                <span>HAPUS</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </section>
                    )}
                </>
            ) : (
                /* TRASH BIN SECTION */
                <section className="space-y-4">
                    {trashItems.length === 0 ? (
                        <div className="bg-[#141414] border border-dashed border-[#2E2E2E] rounded-xl p-10 text-center">
                            <ArchiveRestore className="w-10 h-10 text-[#A3A3A3] mx-auto mb-2 opacity-60" />
                            <p className="text-sm font-mono text-[#A3A3A3]">
                                TRASH BIN KOSONG. JIKA ARCHIVES JUGA KOSONG, PENAMBAHAN DATA BARU AKAN RESET KE ID #1.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {trashItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-[#141414]/80 border border-red-900/50 rounded-xl p-5 flex flex-col justify-between shadow-lg"
                                >
                                    <div>
                                        <div className="flex items-center justify-between text-[11px] font-mono text-[#A3A3A3] mb-3 pb-2 border-b border-[#2E2E2E]">
                                            <span className="text-red-400 font-semibold">DELETED ID #{item.id}</span>
                                            <span className="px-2 py-0.5 rounded bg-red-950/50 border border-red-500/30 text-red-300">
                                                {item.form.toUpperCase()}
                                            </span>
                                        </div>

                                        {item.imageUrl && (
                                            <div className="mb-3 rounded-lg overflow-hidden border border-[#2E2E2E] bg-[#0A0A0A] aspect-video opacity-75">
                                                <img
                                                    src={item.imageUrl}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover grayscale"
                                                />
                                            </div>
                                        )}

                                        <h3 className="text-lg font-bold text-[#F5F5F5] uppercase tracking-wide font-['Chakra_Petch',sans-serif]">
                                            {item.name}
                                        </h3>
                                        <p className="text-xs font-mono text-[#A3A3A3] mt-0.5">
                                            SERIES: <span className="text-[#F5F5F5]">{item.seriesGame}</span>
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-[#2E2E2E]/70">
                                        <button
                                            type="button"
                                            onClick={() => handleRestoreItem(item.id)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/60 text-xs font-mono text-emerald-300 cursor-pointer transition-colors"
                                        >
                                            <RotateCcw className="w-3.5 h-3.5" />
                                            <span>RESTORE</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handlePermanentDelete(item.id)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1F1F1F] hover:bg-red-950/60 border border-[#2E2E2E] hover:border-red-500/60 text-xs font-mono text-red-400 cursor-pointer transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            <span>PERMANEN</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* POP-UP MODAL EDIT */}
            {editingItem && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto"
                    onClick={() => setEditingItem(null)}
                >
                    <div
                        className="w-full max-w-md bg-[#141414] border border-[#EA580C] rounded-xl shadow-[0_0_35px_rgba(234,88,12,0.25)] overflow-hidden my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-4 bg-[#1F1F1F] border-b border-[#2E2E2E] flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-[#EA580C] animate-pulse" />
                                <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#F5F5F5] font-['Chakra_Petch',sans-serif]">
                                    Edit Entitas [ID #{editingItem.id}]
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingItem(null)}
                                className="text-[#A3A3A3] hover:text-[#F5F5F5] p-1 rounded cursor-pointer transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Nama Animatronic
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={editingItem.name}
                                    onChange={(e) =>
                                        setEditingItem({ ...editingItem, name: e.target.value })
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                        Form
                                    </label>
                                    <select
                                        required
                                        value={editingItem.formSelect}
                                        onChange={(e) =>
                                            setEditingItem({
                                                ...editingItem,
                                                formSelect: e.target.value,
                                            })
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] cursor-pointer"
                                    >
                                        {FORM_OPTIONS.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                        Threat (1-10)
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={10}
                                        required
                                        value={editingItem.threatLevel}
                                        onChange={(e) =>
                                            setEditingItem({
                                                ...editingItem,
                                                threatLevel: Number(e.target.value),
                                            })
                                        }
                                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5]"
                                    />
                                </div>
                            </div>

                            {editingItem.formSelect === 'Other' && (
                                <div className="p-3 rounded-lg bg-[#0A0A0A] border border-[#EA580C]/60 space-y-2">
                                    <label className="block text-[11px] font-mono text-[#FB923C] uppercase">
                                        Input Manual Form (Other)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Human Robot, Frog, Pig, Hippo, Wolf, Gator..."
                                        value={editingItem.customForm || ''}
                                        onChange={(e) =>
                                            setEditingItem({
                                                ...editingItem,
                                                customForm: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 rounded bg-[#141414] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-xs text-[#F5F5F5]"
                                    />
                                    <div className="flex flex-wrap gap-1">
                                        {OTHER_FORM_PRESETS.map((preset) => (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() =>
                                                    setEditingItem({
                                                        ...editingItem,
                                                        customForm: preset,
                                                    })
                                                }
                                                className="px-2 py-0.5 rounded bg-[#141414] border border-[#2E2E2E] hover:border-[#EA580C] text-[10px] font-mono text-[#A3A3A3] hover:text-white cursor-pointer"
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Series Game
                                </label>
                                <select
                                    required
                                    value={editingItem.series}
                                    onChange={(e) =>
                                        setEditingItem({ ...editingItem, series: e.target.value })
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] cursor-pointer"
                                >
                                    {SERIES_OPTIONS.map((srv) => (
                                        <option key={srv} value={srv}>
                                            {srv}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Status Entitas
                                </label>
                                <select
                                    value={editingItem.entityStatus}
                                    onChange={(e) =>
                                        setEditingItem({
                                            ...editingItem,
                                            entityStatus: e.target.value,
                                        })
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5] cursor-pointer"
                                >
                                    <option value="Possessed">Possessed (Aktif/Berbahaya)</option>
                                    <option value="Normal">Normal / Non-Possessed</option>
                                    <option value="Pasif">Pasif (Ramah / Non-Agresif)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Catatan Perilaku
                                </label>
                                <input
                                    type="text"
                                    value={editingItem.behaviorNote || ''}
                                    onChange={(e) =>
                                        setEditingItem({
                                            ...editingItem,
                                            behaviorNote: e.target.value,
                                        })
                                    }
                                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] focus:border-[#EA580C] focus:outline-none text-sm text-[#F5F5F5]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-mono text-[#A3A3A3] uppercase mb-1.5">
                                    Foto Entitas
                                </label>
                                <div className="flex items-center gap-3">
                                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0A0A0A] hover:bg-[#1F1F1F] border border-[#2E2E2E] hover:border-[#EA580C] text-xs font-mono text-[#F5F5F5] cursor-pointer">
                                        <ImagePlus className="w-4 h-4 text-[#EA580C]" />
                                        <span>{editingItem.imageUrl ? 'Ubah Foto' : 'Upload Foto'}</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleImageUpload(e, true)}
                                            className="hidden"
                                        />
                                    </label>
                                    {editingItem.imageUrl && (
                                        <div className="flex items-center gap-2">
                                            <img
                                                src={editingItem.imageUrl}
                                                alt="Preview Edit"
                                                className="w-10 h-10 rounded object-cover border border-[#EA580C]"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setEditingItem({ ...editingItem, imageUrl: '' })
                                                }
                                                className="text-xs font-mono text-red-400 hover:underline cursor-pointer"
                                            >
                                                Hapus Foto
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#2E2E2E]">
                                <button
                                    type="button"
                                    onClick={() => setEditingItem(null)}
                                    className="px-4 py-2 rounded-lg bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#2E2E2E] text-xs font-mono text-[#A3A3A3] hover:text-[#F5F5F5] cursor-pointer transition-colors"
                                >
                                    BATAL
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors shadow-[0_0_12px_rgba(234,88,12,0.35)]"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                    <span>Simpan Perubahan</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* POP-UP MODAL KONFIRMASI PINDAH KE TRASH */}
            {deletingItem && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
                    onClick={() => setDeletingItem(null)}
                >
                    <div
                        className="w-full max-w-md bg-[#141414] border border-red-500/80 rounded-xl shadow-[0_0_35px_rgba(239,68,68,0.25)] overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-4 bg-[#1F1F1F] border-b border-[#2E2E2E] flex items-center justify-between">
                            <div className="flex items-center gap-2 text-red-400">
                                <AlertTriangle className="w-4 h-4 animate-pulse" />
                                <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider font-['Chakra_Petch',sans-serif]">
                                    Pindahkan ke Trash Bin
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDeletingItem(null)}
                                className="text-[#A3A3A3] hover:text-[#F5F5F5] p-1 rounded cursor-pointer transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <p className="text-sm text-[#A3A3A3] leading-relaxed">
                                Entitas berikut akan dipindahkan ke <span className="text-[#F5F5F5] font-semibold">Trash Bin</span> dan masih dapat dipulihkan kembali sewaktu-waktu:
                            </p>

                            <div className="p-3.5 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] font-mono text-xs space-y-1">
                                <div className="text-red-400 font-semibold">ID #{deletingItem.id}</div>
                                <div className="text-sm font-bold text-[#F5F5F5] uppercase font-['Chakra_Petch',sans-serif]">
                                    {deletingItem.name}
                                </div>
                                <div className="text-[#A3A3A3]">
                                    FORM: <span className="text-[#F5F5F5]">{deletingItem.form}</span> • SERIES:{' '}
                                    <span className="text-[#F5F5F5]">{deletingItem.series || deletingItem.seriesGame}</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#2E2E2E]">
                                <button
                                    type="button"
                                    onClick={() => setDeletingItem(null)}
                                    className="px-4 py-2 rounded-lg bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#2E2E2E] text-xs font-mono text-[#A3A3A3] hover:text-[#F5F5F5] cursor-pointer transition-colors"
                                >
                                    BATAL
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmDelete}
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs uppercase tracking-wider cursor-pointer transition-colors shadow-[0_0_12px_rgba(220,38,38,0.4)]"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Pindahkan ke Trash</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}