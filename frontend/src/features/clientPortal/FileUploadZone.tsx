import React, { useRef } from 'react'
import { Box } from '@mui/material'
import { UploadCloud, FileBox, Image as ImageIcon, Trash2, FileCheck } from 'lucide-react'
import { useDesign } from '../../theme/design'

export interface AttachedFile {
  id: string
  name: string
  size: number
  type: string
  previewUrl?: string
  rawFile?: File
}

export interface FileUploadZoneProps {
  files: AttachedFile[]
  onFilesChange: (files: AttachedFile[]) => void
  disabled?: boolean
  maxSizeMB?: number
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  files,
  onFilesChange,
  disabled = false,
  maxSizeMB = 50,
}) => {
  const { c } = useDesign()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files
    if (!selected || selected.length === 0) return
    processFiles(Array.from(selected))
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (disabled) return
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files))
    }
  }

  const processFiles = (newFiles: File[]) => {
    const validFiles: AttachedFile[] = []
    newFiles.forEach((file) => {
      if (file.size > maxSizeMB * 1024 * 1024) {
        alert(`File "${file.name}" exceeds maximum allowed size of ${maxSizeMB}MB.`)
        return
      }
      const isImg = file.type.startsWith('image/')
      validFiles.push({
        id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        name: file.name,
        size: file.size,
        type: file.name.split('.').pop()?.toLowerCase() || file.type,
        previewUrl: isImg ? URL.createObjectURL(file) : undefined,
        rawFile: file,
      })
    })
    onFilesChange([...files, ...validFiles])
  }

  const removeFile = (id: string) => {
    if (disabled) return
    onFilesChange(files.filter((f) => f.id !== id))
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Drop Target Box */}
      <Box
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        sx={{
          border: `2px dashed ${c.borderStrong}`,
          borderRadius: '14px',
          bgcolor: c.surfaceAlt,
          padding: '28px 20px',
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          '&:hover': disabled
            ? {}
            : {
                borderColor: c.primary,
                bgcolor: `${c.primary}08`,
              },
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".stl,.ply,.obj,.zip,.rar,.pdf,image/png,image/jpeg,image/webp"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
          disabled={disabled}
        />
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            bgcolor: `${c.primary}18`,
            color: c.primary,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '10px',
          }}
        >
          <UploadCloud size={26} />
        </Box>
        <Box sx={{ fontSize: '0.95rem', fontWeight: 600, color: c.text }}>
          Drag & Drop Digital Scans or Clinical Photos here
        </Box>
        <Box sx={{ fontSize: '0.8rem', color: c.textSoft, marginTop: '4px' }}>
          Supports 3D Scans (.STL, .PLY, .OBJ, .ZIP) and Photos (.JPG, .PNG) up to {maxSizeMB}MB
        </Box>
      </Box>

      {/* File List */}
      {files.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: c.textSoft }}>
            Attached Files ({files.length}):
          </span>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '10px' }}>
            {files.map((file) => {
              const isScan = ['stl', 'ply', 'obj', 'zip'].includes(file.type.toLowerCase())
              return (
                <Box
                  key={file.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    bgcolor: c.surface,
                    border: `1px solid ${c.border}`,
                    boxShadow: c.shadow,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    {file.previewUrl ? (
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'cover' }}
                      />
                    ) : isScan ? (
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '8px',
                          bgcolor: `${c.info}20`,
                          color: c.info,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <FileBox size={18} />
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '8px',
                          bgcolor: `${c.primary}20`,
                          color: c.primary,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <FileCheck size={18} />
                      </Box>
                    )}

                    <Box sx={{ minWidth: 0 }}>
                      <Box
                        sx={{
                          fontSize: '0.83rem',
                          fontWeight: 600,
                          color: c.text,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {file.name}
                      </Box>
                      <Box sx={{ fontSize: '0.72rem', color: c.textMute }}>
                        {formatFileSize(file.size)} • {file.type.toUpperCase()}
                      </Box>
                    </Box>
                  </Box>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => removeFile(file.id)}
                    style={{
                      border: 'none',
                      background: 'none',
                      cursor: disabled ? 'not-allowed' : 'pointer',
                      color: c.danger,
                      padding: '4px',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title="Remove file"
                  >
                    <Trash2 size={16} />
                  </button>
                </Box>
              )
            })}
          </Box>
        </Box>
      )}
    </Box>
  )
}

