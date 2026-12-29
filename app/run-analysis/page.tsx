import { Suspense } from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { RunAnalysisUpload } from '../components/RunAnalysisUpload';
import { FeatureAuthFallback, FeatureAuthGuard } from '../components/FeatureAuthGuard';

export default function RunAnalysisPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-100 selection:bg-orange-500 selection:text-white">
      <Navbar />
      <Suspense fallback={<FeatureAuthFallback />}>
        <FeatureAuthGuard>
          <main>
            <RunAnalysisUpload />
          </main>
        </FeatureAuthGuard>
      </Suspense>
      <Footer />
    </div>
  );
}
