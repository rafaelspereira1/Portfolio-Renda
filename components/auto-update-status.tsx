'use client'

import { useAutoQuoteUpdate } from '@/lib/hooks/useAutoQuoteUpdate'
import { RefreshCw, Clock, AlertCircle, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

function formatTimeAgo(date: Date | null): string {
  if (!date) return 'Nunca'
  
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  
  if (diffMins < 1) return 'Agora'
  if (diffMins < 60) return `${diffMins}min atrás`
  if (diffHours < 24) return `${diffHours}h atrás`
  return date.toLocaleDateString('pt-BR')
}

function formatNextUpdate(date: Date | null): string {
  if (!date) return '-'
  
  const now = new Date()
  const diffMs = date.getTime() - now.getTime()
  
  if (diffMs <= 0) return 'Em breve'
  
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const remainingMins = diffMins % 60
  
  if (diffHours > 0) {
    return `${diffHours}h ${remainingMins}min`
  }
  return `${diffMins}min`
}

export function AutoUpdateStatus() {
  const { lastUpdate, nextUpdate, isUpdating, error, forceUpdate } = useAutoQuoteUpdate()

  const handleForceUpdate = async () => {
    try {
      await forceUpdate()
    } catch {
      // Erro já tratado no hook
    }
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleForceUpdate}
            disabled={isUpdating}
            className="w-full justify-start gap-2 text-xs"
          >
            {isUpdating ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : error ? (
              <AlertCircle className="h-3 w-3 text-red-500" />
            ) : lastUpdate ? (
              <Check className="h-3 w-3 text-green-500" />
            ) : (
              <Clock className="h-3 w-3 text-gray-400" />
            )}
            <span className="truncate">
              {isUpdating 
                ? 'Atualizando...' 
                : `Atualizado: ${formatTimeAgo(lastUpdate)}`
              }
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-[200px]">
          <div className="text-xs space-y-1">
            <p><strong>Última atualização:</strong> {formatTimeAgo(lastUpdate)}</p>
            <p><strong>Próxima em:</strong> {formatNextUpdate(nextUpdate)}</p>
            {error && <p className="text-red-500"><strong>Erro:</strong> {error}</p>}
            <p className="text-muted-foreground mt-2">Clique para atualizar agora</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
