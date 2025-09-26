import { useEffect } from 'react'

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title || 'Fikir/Öneri Havuzu'
    
    return () => {
      document.title = 'Fikir/Öneri Havuzu'
    }
  }, [title])
}
