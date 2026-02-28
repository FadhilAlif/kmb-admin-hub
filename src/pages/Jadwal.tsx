import { useState } from "react";
import { useSessionsWithStudents, useUpdateSession } from "@/hooks/useMockData";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerFooter, DrawerClose } from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { toast } from "sonner";
import type { Session } from "@/lib/mockData";

export default function Jadwal() {
  const { data: sessions, isLoading } = useSessionsWithStudents();
  const updateMutation = useUpdateSession();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<Session["status"]>("scheduled");
  const [editNotes, setEditNotes] = useState("");

  const selected = sessions?.find((s) => s.id === selectedId);

  const openDrawer = (s: NonNullable<typeof selected>) => {
    setSelectedId(s.id);
    setEditStatus(s.status);
    setEditNotes(s.instructor_notes);
  };

  const handleSave = () => {
    if (!selectedId) return;
    updateMutation.mutate({ id: selectedId, status: editStatus, instructor_notes: editNotes }, {
      onSuccess: () => { toast.success("Sesi diperbarui!"); setSelectedId(null); },
    });
  };

  const statusColor = (s: string) =>
    s === "completed" ? "default" : s === "canceled" ? "destructive" : "secondary";

  const sorted = sessions?.slice().sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Jadwal & Evaluasi</h2>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Waktu</TableHead>
              <TableHead>Murid</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted?.map((s) => (
              <TableRow key={s.id} className="cursor-pointer" onClick={() => openDrawer(s)}>
                <TableCell>{format(new Date(s.start_time), "dd/MM/yyyy")}</TableCell>
                <TableCell>{format(new Date(s.start_time), "HH:mm")} – {format(new Date(s.end_time), "HH:mm")}</TableCell>
                <TableCell className="font-medium">{s.student?.name ?? "—"}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant={statusColor(s.status)}>{s.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Session Detail Drawer */}
      <Drawer open={!!selectedId} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Detail Sesi</DrawerTitle>
            <DrawerDescription>{selected?.student?.name} — {selected ? format(new Date(selected.start_time), "dd/MM/yyyy HH:mm") : ""}</DrawerDescription>
          </DrawerHeader>
          {selected && (
            <div className="px-4 space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Titik Jemput</p>
                <p className="font-medium text-foreground">{selected.student?.pickup_address ?? "—"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Status</p>
                <Select value={editStatus} onValueChange={(v) => setEditStatus(v as Session["status"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Catatan Instruktur</p>
                <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Tulis catatan evaluasi..." rows={4} />
              </div>
            </div>
          )}
          <DrawerFooter>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>Simpan</Button>
            <DrawerClose asChild><Button variant="outline">Tutup</Button></DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
