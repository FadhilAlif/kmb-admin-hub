import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import Overview from "@/pages/Overview";
import Pembayaran from "@/pages/Pembayaran";
import Jadwal from "@/pages/Jadwal";
import Peserta from "@/pages/Peserta";
import PesertaDetail from "@/pages/PesertaDetail";
import Katalog from "@/pages/Katalog";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Overview />} />
            <Route path="/pembayaran" element={<Pembayaran />} />
            <Route path="/jadwal" element={<Jadwal />} />
            <Route path="/peserta" element={<Peserta />} />
            <Route path="/peserta/:id" element={<PesertaDetail />} />
            <Route path="/katalog" element={<Katalog />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
