import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { RunAnalysisUpload } from '../components/RunAnalysisUpload';

export default function RunAnalysisPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />
      <main>
        <RunAnalysisUpload />
      </main>
      <Footer />
    </div>
  );
}
