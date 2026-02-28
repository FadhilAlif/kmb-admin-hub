import { useStudents } from "@/hooks/useMockData";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";

export default function Peserta() {
  const { data: students, isLoading } = useStudents();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Data Peserta</h2>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead className="hidden sm:table-cell">No. HP</TableHead>
              <TableHead className="hidden md:table-cell">Alamat Jemput</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students?.map((s) => (
              <TableRow key={s.id} className="cursor-pointer" onClick={() => navigate(`/peserta/${s.id}`)}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="hidden sm:table-cell">{s.phone_number}</TableCell>
                <TableCell className="hidden md:table-cell truncate max-w-[200px]">{s.pickup_address}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
