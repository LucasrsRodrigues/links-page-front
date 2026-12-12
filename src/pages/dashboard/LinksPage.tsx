import { useState, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import LinkIcon from '@/components/common/LinkIcon'
import {
  Plus,
  Search, GripVertical
} from 'lucide-react'
import { useLinks } from '@/hooks/useLinks'
import LinkCard from '@/components/common/LinkCard'
import EmptyState from '@/components/common/EmptyState'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { iconOptions } from '@/utils/themes'
import { toast } from 'sonner'
import type { LinkType } from '@/types'
import { ColorPicker } from '@/components/ui/color-picker'

// Interface para o form data
interface LinkFormData {
  title: string
  url: string
  description: string
  icon: string
  color: string
}

// Componente LinkForm com props tipadas e estáveis
interface LinkFormProps {
  formData: LinkFormData
  onFieldChange: (field: keyof LinkFormData, value: string) => void
  onSubmit: () => void
  onCancel: () => void
  isEditing: boolean
}

const LinkForm = ({ formData, onFieldChange, onSubmit, onCancel, isEditing }: LinkFormProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          placeholder="Ex: Meu Instagram"
          value={formData.title}
          onChange={(e) => onFieldChange('title', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="url">URL *</Label>
        <Input
          id="url"
          placeholder="Ex: https://instagram.com/usuario"
          value={formData.url}
          onChange={(e) => onFieldChange('url', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          placeholder="Descrição opcional..."
          value={formData.description}
          onChange={(e) => onFieldChange('description', e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Ícone</Label>
          <Select
            value={formData.icon}
            onValueChange={(value) => onFieldChange('icon', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Escolher ícone" />
            </SelectTrigger>
            <SelectContent>
              {iconOptions.map((icon) => (
                <SelectItem key={icon} value={icon}>
                  <div className="flex items-center space-x-2">
                    <LinkIcon icon={icon} className="w-4 h-4" />
                    <span className="capitalize">{icon.replace('-', ' ')}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ColorPicker
          value={formData.color}
          onChange={(color) => onFieldChange('color', color)}
        />
      </div>

      {/* Preview */}
      <div className="space-y-2">
        <Label>Preview</Label>
        <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
          <div className="flex items-center space-x-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: formData.color }}
            >
              <LinkIcon icon={formData.icon} className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">{formData.title || 'Título do Link'}</h3>
              {formData.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400">{formData.description}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="button" onClick={onSubmit}>
          {isEditing ? 'Atualizar' : 'Criar'} Link
        </Button>
      </div>
    </div>
  )
}

const LinksPage = () => {
  const {
    links,
    createLink,
    updateLink,
    deleteLink,
    reorderLinks,
    isLoading
  } = useLinks(true)

  const [searchQuery, setSearchQuery] = useState('')
  const [showInactive, setShowInactive] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingLink, setEditingLink] = useState<LinkType | null>(null)
  const [formData, setFormData] = useState<LinkFormData>({
    title: '',
    url: '',
    description: '',
    icon: '',
    color: '#3B82F6'
  })

  // Memoizar o filtro de links
  const filteredLinks = useMemo(() => {
    return links.filter(link => {
      const matchesSearch = link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        link.url.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus = showInactive ? true : link.isActive

      return matchesSearch && matchesStatus
    })
  }, [links, searchQuery, showInactive])

  // Handler para mudanças no formulário - estável
  const handleFieldChange = useCallback((field: keyof LinkFormData, value: string) => {
    setFormData(prevData => ({
      ...prevData,
      [field]: value
    }))
  }, [])

  const resetForm = useCallback(() => {
    setFormData({
      title: '',
      url: '',
      description: '',
      icon: '',
      color: '#3B82F6'
    })
  }, [])

  const handleCreate = useCallback(() => {
    if (!formData.title || !formData.url) {
      toast.error('Título e URL são obrigatórios')
      return
    }

    try {
      new URL(formData.url.startsWith('http') ? formData.url : `https://${formData.url}`)
    } catch {
      toast.error('URL inválida')
      return
    }

    createLink({
      title: formData.title,
      url: formData.url.startsWith('http') ? formData.url : `https://${formData.url}`,
      description: formData.description || undefined,
      icon: formData.icon || undefined,
      color: formData.color
    })

    setIsCreateDialogOpen(false)
    resetForm()
  }, [formData, createLink, resetForm])

  const handleEdit = useCallback((link: LinkType) => {
    setEditingLink(link)
    setFormData({
      title: link.title,
      url: link.url,
      description: link.description || '',
      icon: link.icon || '',
      color: link.color || '#3B82F6'
    })
  }, [])

  const handleUpdate = useCallback(() => {
    if (!editingLink || !formData.title || !formData.url) {
      toast.error('Título e URL são obrigatórios')
      return
    }

    try {
      new URL(formData.url.startsWith('http') ? formData.url : `https://${formData.url}`)
    } catch {
      toast.error('URL inválida')
      return
    }

    updateLink({
      id: editingLink.id,
      data: {
        title: formData.title,
        url: formData.url.startsWith('http') ? formData.url : `https://${formData.url}`,
        description: formData.description || undefined,
        icon: formData.icon || undefined,
        color: formData.color
      }
    })

    setEditingLink(null)
    resetForm()
  }, [editingLink, formData, updateLink, resetForm])

  const handleCancel = useCallback(() => {
    if (editingLink) {
      setEditingLink(null)
    } else {
      setIsCreateDialogOpen(false)
    }
    resetForm()
  }, [editingLink, resetForm])

  const handleDelete = useCallback((id: string) => {
    if (confirm('Tem certeza que deseja excluir este link?')) {
      deleteLink(id)
    }
  }, [deleteLink])

  const handleToggleActive = useCallback((id: string, isActive: boolean) => {
    updateLink({
      id,
      data: { isActive }
    })
  }, [updateLink])

  const handleDragEnd = useCallback((result: any) => {
    if (!result.destination) return

    const items = Array.from(filteredLinks)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    const linkIds = items.map(item => item.id)
    reorderLinks(linkIds)
  }, [filteredLinks, reorderLinks])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Meus Links
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie e organize seus links
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Link
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Criar Novo Link</DialogTitle>
            </DialogHeader>
            <LinkForm
              formData={formData}
              onFieldChange={handleFieldChange}
              onSubmit={handleCreate}
              onCancel={handleCancel}
              isEditing={false}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar links..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="show-inactive"
                checked={showInactive}
                onCheckedChange={setShowInactive}
              />
              <Label htmlFor="show-inactive" className="text-sm">
                Mostrar inativos
              </Label>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
              <span>{filteredLinks.length} link{filteredLinks.length !== 1 ? 's' : ''}</span>
              <span>•</span>
              <span>{links.filter(l => l.isActive).length} ativo{links.filter(l => l.isActive).length !== 1 ? 's' : ''}</span>
            </div>

            <Badge variant="outline">
              {links.reduce((sum, link) => sum + link.clicks, 0)} cliques totais
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Links List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filteredLinks.length === 0 ? (
        <EmptyState
          icon={<Plus className="w-16 h-16" />}
          title={links.length === 0 ? "Nenhum link criado" : "Nenhum link encontrado"}
          description={
            links.length === 0
              ? "Crie seu primeiro link para começar"
              : "Tente ajustar os filtros de busca"
          }
          action={
            links.length === 0
              ? {
                label: 'Criar Primeiro Link',
                onClick: () => setIsCreateDialogOpen(true)
              }
              : undefined
          }
        />
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="links">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="space-y-4"
              >
                {filteredLinks.map((link, index) => (
                  <Draggable key={link.id} draggableId={link.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`${snapshot.isDragging ? 'opacity-75' : ''}`}
                      >
                        <div className="flex items-center space-x-2">
                          <div
                            {...provided.dragHandleProps}
                            className="cursor-move text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            <GripVertical className="w-5 h-5" />
                          </div>

                          <div className="flex-1">
                            <LinkCard
                              link={link}
                              onEdit={handleEdit}
                              onDelete={handleDelete}
                              onToggleActive={handleToggleActive}
                              onViewStats={(id) => console.log('View stats for:', id)}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingLink} onOpenChange={(open) => !open && setEditingLink(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Editar Link</DialogTitle>
          </DialogHeader>
          <LinkForm
            formData={formData}
            onFieldChange={handleFieldChange}
            onSubmit={handleUpdate}
            onCancel={handleCancel}
            isEditing={true}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default LinksPage