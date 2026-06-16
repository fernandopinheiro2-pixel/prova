import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Star } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { StickerCard } from '../components/post/StickerCard';
import { StickerCardSkeleton } from '../components/ui/Skeleton';
import { stickerService, type StickerInput } from '../services/stickerService';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import type { Sticker } from '../types/database';

const TEAMS = [
  'Brasil', 'Argentina', 'França', 'Alemanha', 'Espanha', 'Portugal',
  'Inglaterra', 'Itália', 'Holanda', 'Bélgica', 'Croácia', 'Uruguai',
  'México', 'Estados Unidos', 'Japão', 'Coreia do Sul', 'Senegal', 'Marrocos',
];

const POSITIONS = ['Goleiro', 'Defensor', 'Lateral', 'Volante', 'Meio-campo', 'Atacante'];

const defaultForm: StickerInput = {
  athlete_name: '',
  team: '',
  position: '',
  shirt_number: null,
  image_url: '',
  description: '',
};

export function StickersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSticker, setEditingSticker] = useState<Sticker | null>(null);
  const [form, setForm] = useState<StickerInput>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const loadStickers = async () => {
    setLoading(true);
    try {
      const data = await stickerService.getAll();
      setStickers(data as Sticker[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStickers(); }, []);

  const filtered = search
    ? stickers.filter(s =>
        s.athlete_name.toLowerCase().includes(search.toLowerCase()) ||
        s.team.toLowerCase().includes(search.toLowerCase())
      )
    : stickers;

  const handleOpenCreate = () => {
    setEditingSticker(null);
    setForm(defaultForm);
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const handleOpenEdit = (s: Sticker) => {
    setEditingSticker(s);
    setForm({
      athlete_name: s.athlete_name,
      team: s.team,
      position: s.position,
      shirt_number: s.shirt_number,
      image_url: s.image_url,
      description: s.description || '',
    });
    setImagePreview(s.image_url);
    setImageFile(null);
    setModalOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!user) return;
    if (!form.athlete_name || !form.team || !form.position) {
      toast.error('Preencha os campos obrigatórios.');
      return;
    }
    setSaving(true);
    try {
      let imageUrl = form.image_url;
      if (imageFile) {
        imageUrl = await stickerService.uploadImage(imageFile, user.id);
      }

      if (editingSticker) {
        await stickerService.update(editingSticker.id, { ...form, image_url: imageUrl });
        toast.success('Figurinha atualizada!');
      } else {
        await stickerService.create(user.id, { ...form, image_url: imageUrl });
        toast.success('Figurinha criada!');
      }
      setModalOpen(false);
      loadStickers();
    } catch {
      toast.error('Erro ao salvar figurinha.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir esta figurinha?')) return;
    try {
      await stickerService.delete(id);
      setStickers(prev => prev.filter(s => s.id !== id));
      toast.success('Figurinha excluída.');
    } catch {
      toast.error('Erro ao excluir.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-[#009739]" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Figurinhas</h1>
        </div>
        <Button onClick={handleOpenCreate} size="sm" icon={<Plus className="w-4 h-4" />}>
          Nova figurinha
        </Button>
      </div>

      {/* Search */}
      <Input
        placeholder="Pesquisar atleta ou seleção..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        icon={<Search className="w-4 h-4" />}
      />

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[1,2,3,4,5,6].map(i => <StickerCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="text-5xl">⭐</div>
          <p className="text-gray-500">Nenhuma figurinha encontrada.</p>
          <Button onClick={handleOpenCreate} icon={<Plus className="w-4 h-4" />}>
            Criar primeira figurinha
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filtered.map(sticker => (
            <div key={sticker.id} className="relative group">
              <Link to={`/figurinha/${sticker.id}`}>
                <StickerCard sticker={sticker} compact />
              </Link>
              {user?.id === sticker.owner_id && (
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleOpenEdit(sticker)}
                    className="w-6 h-6 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow text-blue-500 hover:text-blue-700"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDelete(sticker.id)}
                    className="w-6 h-6 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Create/Edit */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSticker ? 'Editar figurinha' : 'Nova figurinha'}
        size="lg"
      >
        <div className="space-y-4">
          {/* Preview + Image Upload */}
          <div className="flex gap-4">
            {imagePreview && (
              <div className="w-32 flex-shrink-0">
                <StickerCard sticker={{ ...defaultForm as any, ...form, image_url: imagePreview, id: '', owner_id: '', created_at: '', updated_at: '' }} compact />
              </div>
            )}
            <div className="flex-1 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Imagem da figurinha
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-sm text-gray-500 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#009739] file:text-white file:cursor-pointer"
                />
              </div>
              <Input
                label="URL da imagem (alternativo)"
                value={form.image_url}
                onChange={e => { setForm(f => ({ ...f, image_url: e.target.value })); setImagePreview(e.target.value); }}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Input
                label="Nome do atleta *"
                value={form.athlete_name}
                onChange={e => setForm(f => ({ ...f, athlete_name: e.target.value }))}
                placeholder="Nome completo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seleção *</label>
              <select
                value={form.team}
                onChange={e => setForm(f => ({ ...f, team: e.target.value }))}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#009739]"
              >
                <option value="">Selecione</option>
                {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Posição *</label>
              <select
                value={form.position}
                onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#009739]"
              >
                <option value="">Selecione</option>
                {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <Input
                label="Número da camisa"
                type="number"
                value={form.shirt_number?.toString() || ''}
                onChange={e => setForm(f => ({ ...f, shirt_number: e.target.value ? parseInt(e.target.value) : null }))}
                placeholder="10"
              />
            </div>
            <div className="col-span-2">
              <Input
                label="Descrição"
                value={form.description || ''}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Breve descrição do atleta..."
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleSave} loading={saving}>
              {editingSticker ? 'Salvar alterações' : 'Criar figurinha'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
