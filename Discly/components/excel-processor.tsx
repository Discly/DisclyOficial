'use client'

import { useState, useCallback } from 'react'
import * as XLSX from 'xlsx'
import { FileUpload } from './file-upload'
import { DataPreviewTable } from './data-preview-table'
import { PriceAdjustmentControls } from './price-adjustment-controls'
import { DownloadControls } from './download-controls'
import { roundPrice, applyPercentageChange, isNumericValue } from '@/lib/price-utils'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Sparkles, Zap } from 'lucide-react'

interface SpreadsheetData {
  headers: string[]
  data: (string | number)[][]
  originalFileName: string
}

export function ExcelProcessor() {
  const [file, setFile] = useState<File | null>(null)
  const [spreadsheetData, setSpreadsheetData] = useState<SpreadsheetData | null>(null)
  const [processedData, setProcessedData] = useState<(string | number)[][] | null>(null)
  const [selectedColumns, setSelectedColumns] = useState<Set<number>>(new Set())
  const [isLoading, setIsLoading] = useState(false)

  const parseFile = useCallback(async (file: File) => {
    setIsLoading(true)
    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: 'array' })
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]
      
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        raw: true,
        defval: '',
      }) as (string | number)[][]

      if (jsonData.length < 2) {
        toast.error('O arquivo não contém dados suficientes')
        return
      }

      const headers = jsonData[0].map((h) => String(h))
      const data = jsonData.slice(1)

      setSpreadsheetData({
        headers,
        data,
        originalFileName: file.name.replace(/\.[^/.]+$/, ''),
      })
      setProcessedData(null)
      setSelectedColumns(new Set())
      toast.success('Arquivo carregado com sucesso!')
    } catch (error) {
      console.error('Error parsing file:', error)
      toast.error('Erro ao ler o arquivo. Verifique se é um arquivo válido.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile)
    parseFile(selectedFile)
  }, [parseFile])

  const handleClearFile = useCallback(() => {
    setFile(null)
    setSpreadsheetData(null)
    setProcessedData(null)
    setSelectedColumns(new Set())
  }, [])

  const handleColumnSelect = useCallback((columnIndex: number) => {
    setSelectedColumns((prev) => {
      const next = new Set(prev)
      if (next.has(columnIndex)) {
        next.delete(columnIndex)
      } else {
        next.add(columnIndex)
      }
      return next
    })
  }, [])

  const applyRounding = useCallback(() => {
    if (!spreadsheetData || selectedColumns.size === 0) return

    const baseData = processedData || spreadsheetData.data
    const newData = baseData.map((row) =>
      row.map((cell, colIndex) => {
        if (selectedColumns.has(colIndex) && isNumericValue(cell)) {
          return roundPrice(cell)
        }
        return cell
      })
    )

    setProcessedData(newData)
    toast.success('Arredondamento aplicado!')
  }, [spreadsheetData, processedData, selectedColumns])

  const applyPercentage = useCallback((percentage: number) => {
    if (!spreadsheetData || selectedColumns.size === 0) return

    const baseData = processedData || spreadsheetData.data
    const newData = baseData.map((row) =>
      row.map((cell, colIndex) => {
        if (selectedColumns.has(colIndex) && isNumericValue(cell)) {
          return applyPercentageChange(cell, percentage)
        }
        return cell
      })
    )

    setProcessedData(newData)
    const action = percentage >= 0 ? 'Acréscimo' : 'Desconto'
    toast.success(`${action} de ${Math.abs(percentage)}% aplicado!`)
  }, [spreadsheetData, processedData, selectedColumns])

  const resetChanges = useCallback(() => {
    setProcessedData(null)
    toast.info('Alterações resetadas')
  }, [])

  const downloadXlsx = useCallback(() => {
    if (!spreadsheetData) return

    const dataToExport = processedData || spreadsheetData.data
    const exportData = [spreadsheetData.headers, ...dataToExport]
    
    const worksheet = XLSX.utils.aoa_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Dados')
    
    const fileName = `${spreadsheetData.originalFileName}_processado.xlsx`
    XLSX.writeFile(workbook, fileName)
    toast.success('Arquivo XLSX baixado!')
  }, [spreadsheetData, processedData])

  const downloadCsv = useCallback(() => {
    if (!spreadsheetData) return

    const dataToExport = processedData || spreadsheetData.data
    const exportData = [spreadsheetData.headers, ...dataToExport]
    
    const worksheet = XLSX.utils.aoa_to_sheet(exportData)
    const csv = XLSX.utils.sheet_to_csv(worksheet, { FS: ';' })
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${spreadsheetData.originalFileName}_processado.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    toast.success('Arquivo CSV baixado!')
  }, [spreadsheetData, processedData])

  // Upload View
  if (!spreadsheetData) {
    return (
      <div className="space-y-8">
        {/* Title Section */}
        <div className="text-center">
          <h2 className="text-4xl font-bold italic text-white md:text-5xl">
            Envie seu Arquivo Excel
          </h2>
          <p className="mt-4 text-lg text-white/90">
            Aplique regras customizadas de arredondamento aos seus dados numéricos
            <br />
            com precisão e controle <Zap className="inline h-5 w-5 text-yellow-300" />
          </p>
        </div>

        {/* Rules Card */}
        <div className="mx-auto max-w-2xl rounded-2xl bg-card p-6 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-bold text-foreground">
              Regras de Arredondamento
            </h3>
          </div>
          
          <div className="mt-4 space-y-3 border-l-2 border-violet-200 pl-4">
            <div className="flex items-start gap-2">
              <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-violet-500" />
              <p className="text-sm text-foreground">
                <span className="font-semibold">{"Números < 1.000:"}</span>{" "}
                Arredonda para X2.90, X4.90, X7.90 ou X9.90{" "}
                <span className="font-mono text-xs text-violet-600">
                  Ex: 853 → 852.90
                </span>
              </p>
            </div>
            <div className="flex items-start gap-2">
              <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-violet-500" />
              <p className="text-sm text-foreground">
                <span className="font-semibold">{"Números ≥1.000:"}</span>{" "}
                Arredonda para o valor terminando em 9{" "}
                <span className="font-mono text-xs text-violet-600">
                  Ex: 1.045 → 1.049
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Upload Area */}
        <div className="mx-auto max-w-2xl">
          <FileUpload
            onFileSelect={handleFileSelect}
            selectedFile={file}
            onClear={handleClearFile}
          />
        </div>

        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent" />
          </div>
        )}
      </div>
    )
  }

  // Data Processing View
  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex items-center justify-between rounded-2xl bg-card p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Selecione as Colunas
            </h2>
            <p className="text-sm text-muted-foreground">
              {spreadsheetData.data.length} linhas x {spreadsheetData.headers.length} colunas
            </p>
          </div>
        </div>
        <Button
          onClick={handleClearFile}
          variant="outline"
          className="btn-animate border-violet-300 text-violet-600 hover:bg-violet-50"
        >
          Recomeçar
        </Button>
      </div>

      {/* Controls Card */}
      <div className="rounded-2xl bg-card p-6 shadow-xl">
        <PriceAdjustmentControls
          headers={spreadsheetData.headers}
          data={spreadsheetData.data}
          selectedColumns={selectedColumns}
          onColumnSelect={handleColumnSelect}
          selectedColumnsCount={selectedColumns.size}
          onApplyRounding={applyRounding}
          onApplyPercentage={applyPercentage}
          onReset={resetChanges}
          hasProcessedData={!!processedData}
        />
      </div>

      {/* Data Table */}
      <DataPreviewTable
        headers={spreadsheetData.headers}
        data={spreadsheetData.data}
        selectedColumns={selectedColumns}
        processedData={processedData}
      />

      {/* Download Section */}
      <DownloadControls
        onDownloadXlsx={downloadXlsx}
        onDownloadCsv={downloadCsv}
        disabled={!spreadsheetData}
      />

      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent" />
        </div>
      )}
    </div>
  )
}
