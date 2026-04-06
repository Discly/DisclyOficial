'use client'

import { Button } from '@/components/ui/button'
import { FileSpreadsheet, FileText, Download } from 'lucide-react'

interface DownloadControlsProps {
  onDownloadXlsx: () => void
  onDownloadCsv: () => void
  disabled?: boolean
}

export function DownloadControls({
  onDownloadXlsx,
  onDownloadCsv,
  disabled = false,
}: DownloadControlsProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-card p-6 shadow-xl sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-violet-600">
          <Download className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-semibold text-foreground">Baixar Planilha</p>
          <p className="text-sm text-muted-foreground">
            Exporte no formato desejado
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <Button
          onClick={onDownloadXlsx}
          disabled={disabled}
          className="btn-animate bg-gradient-to-r from-violet-500 to-violet-600 text-white hover:from-violet-600 hover:to-violet-700"
        >
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          .XLSX
        </Button>
        <Button
          onClick={onDownloadCsv}
          disabled={disabled}
          variant="outline"
          className="btn-animate border-violet-300 text-violet-600 hover:bg-violet-50"
        >
          <FileText className="mr-2 h-4 w-4" />
          .CSV
        </Button>
      </div>
    </div>
  )
}
