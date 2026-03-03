import { useState } from "react";
import {
  usePackages,
  useTogglePackageActive,
  useSavePackage,
  type Package,
} from "@/hooks/useSupabaseData";
import { formatRupiah } from "@/lib/mockData";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil } from "lucide-react";
import { toast } from "sonner";

type FormData = {
  id?: string;
  name: string;
  car_type: Package["car_type"];
  price: string;
  total_sessions: string;
  is_active: boolean;
};
const emptyForm: FormData = {
  name: "",
  car_type: "mobil_kursus",
  price: "",
  total_sessions: "",
  is_active: true,
};

export default function Katalog() {
  const { data: packages, isLoading } = usePackages();
  const toggleMutation = useTogglePackageActive();
  const saveMutation = useSavePackage();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormData>(emptyForm);

  const openAdd = () => {
    setForm(emptyForm);
    setFormOpen(true);
  };
  const openEdit = (p: Package) => {
    setForm({
      id: p.id,
      name: p.name,
      car_type: p.car_type,
      price: String(p.price),
      total_sessions: String(p.total_sessions),
      is_active: p.is_active,
    });
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.price || !form.total_sessions) {
      toast.error("Lengkapi semua field.");
      return;
    }
    saveMutation.mutate(
      {
        id: form.id,
        name: form.name,
        car_type: form.car_type,
        price: Number(form.price),
        total_sessions: Number(form.total_sessions),
        is_active: form.is_active,
      },
      {
        onSuccess: () => {
          toast.success(form.id ? "Paket diperbarui!" : "Paket ditambahkan!");
          setFormOpen(false);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-2xl font-bold text-foreground">Katalog Paket</h2>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Tambah Paket
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead className="hidden sm:table-cell">Tipe</TableHead>
              <TableHead>Harga</TableHead>
              <TableHead className="hidden sm:table-cell">Sesi</TableHead>
              <TableHead>Aktif</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {packages?.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant="outline">
                    {p.car_type === "mobil_kursus"
                      ? "Mobil Kursus"
                      : "Mobil Sendiri"}
                  </Badge>
                </TableCell>
                <TableCell>{formatRupiah(p.price)}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  {p.total_sessions}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={p.is_active}
                    onCheckedChange={() => toggleMutation.mutate(p.id)}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(p)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{form.id ? "Edit Paket" : "Tambah Paket"}</DialogTitle>
            <DialogDescription>Isi detail paket kursus</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Paket</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Tipe Mobil</Label>
              <Select
                value={form.car_type}
                onValueChange={(v) =>
                  setForm({ ...form, car_type: v as Package["car_type"] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mobil_kursus">Mobil Kursus</SelectItem>
                  <SelectItem value="mobil_sendiri">Mobil Sendiri</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Harga (Rp)</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div>
              <Label>Jumlah Sesi</Label>
              <Input
                type="number"
                value={form.total_sessions}
                onChange={(e) =>
                  setForm({ ...form, total_sessions: e.target.value })
                }
              />
            </div>
            <Button
              className="w-full"
              onClick={handleSave}
              disabled={saveMutation.isPending}
            >
              {form.id ? "Simpan Perubahan" : "Tambah"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
