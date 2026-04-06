import { ExcelProcessor } from '@/components/excel-processor'
import { Toaster } from '@/components/ui/sonner'
import { Sparkles } from 'lucide-react'

export default function Home() {
  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen animated-gradient-bg">
        {/* Header */}
        <header className="bg-card/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">Discly</h1>
                <p className="text-xs text-muted-foreground">
                  Arredondamento inteligente de dados
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-5xl px-4 py-12">
          <ExcelProcessor />
        </main>
      </div>
    </>
  )
}
