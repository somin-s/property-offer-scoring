'use client'

import { useRef, useState } from 'react'
import { Upload, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface UploadDropzoneProps {
  onFile: (file: File) => void
  onDemo: () => void
}

export default function UploadDropzone({ onFile, onDemo }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleFiles(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file.')
      return
    }
    setError(null)
    onFile(file)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-4 rounded-xl border-2 border-dashed px-8 py-16 text-center transition-colors',
          dragging
            ? 'border-primary bg-primary/5'
            : 'border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50'
        )}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Upload className="h-6 w-6" />
        </div>
        <div>
          <p className="text-base font-medium text-foreground">
            Drop your Section 32 or Contract of Sale here
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            PDF files only — drag and drop, or click to browse
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && (
        <p className="mt-2 text-center text-sm text-destructive">{error}</p>
      )}

      <div className="mt-6 flex flex-col items-center gap-3">
        <span className="text-xs text-muted-foreground">— or —</span>
        <Button variant="outline" onClick={onDemo} className="gap-2">
          <FileText className="h-4 w-4" />
          Load Demo Section 32
        </Button>
        <p className="text-xs text-muted-foreground">
          A realistic sample contract — great for the demo walkthrough
        </p>
      </div>
    </div>
  )
}
