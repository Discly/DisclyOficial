'use client'

import { useCallback, useState } from 'react'
import { Upload, FileSpreadsheet, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  acceptedFormats?: string
  selectedFile?: File | null
  onClear?: () => void
}

export function FileUpload({
  onFileSelect,
  acceptedFormats = '.xlsx,.xls,.csv',
  selectedFile,
  onClear,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) {
        onFileSelect(file)
      }
    },
    [onFileSelect]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        onFileSelect(file)
      }
    },
    [onFileSelect]
  )

  if (selectedFile) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-card p-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500">
            <FileSpreadsheet className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="font-semibold text-foreground">{selectedFile.name}</p>
            <p className="text-sm text-muted-foreground">
              {(selectedFile.size / 1024).toFixed(2)} KB
            </p>
          </div>
        </div>
        {onClear && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClear}
            className="text-muted-foreground hover:text-destructive"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>
    )
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative flex flex-col items-center justify-center gap-6 rounded-2xl bg-card p-12 shadow-xl transition-all',
        isDragging && 'ring-2 ring-primary ring-offset-2'
      )}
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-500 shadow-lg">
        <Upload className="h-10 w-10 text-white" />
      </div>
      <div className="text-center">
        <p className="text-xl font-bold text-foreground">
          Arraste seu arquivo Excel aqui
        </p>
        <p className="mt-2 text-muted-foreground">
          ou clique para selecionar
        </p>
      </div>
      <input
        type="file"
        accept={acceptedFormats}
        onChange={handleFileChange}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
      <p className="rounded-lg bg-muted px-4 py-2 text-xs text-muted-foreground">
        Suporta arquivos .xlsx, .xls e .csv
      </p>
    </div>
  )
}
